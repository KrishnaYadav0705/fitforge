import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateWorkoutPlanTemplate } from '../utils/workoutTemplates.js';

const router = Router();

const ALLOWED_EQUIPMENT = [
  'bodyweight',
  'dumbbells',
  'resistance_bands',
  'pull_up_bar',
  'kettlebell',
  'bench',
  'barbell',
  'cable_machine',
];

const ALLOWED_INTERESTS = [
  'general_fitness',
  'strength',
  'mobility',
  'endurance',
  'flexibility',
  'core',
];

const onboardingSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  age: z.coerce.number().int().min(13, 'Age must be at least 13.').max(100, 'Age must be 100 or less.'),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  workoutLocation: z.enum(['home', 'gym']),
  equipment: z
    .array(z.enum(ALLOWED_EQUIPMENT))
    .min(1, 'Select at least one equipment option.'),
  daysPerWeek: z.coerce.number().int().min(2, 'Choose 2 to 6 days per week.').max(6),
  interests: z.array(z.enum(ALLOWED_INTERESTS)).default([]),
});

const updateProfileSchema = onboardingSchema.partial();

// Helper to create an active plan inside a transaction
export async function createActivePlanForUser(tx, userId, profileData) {
  await tx.workoutPlan.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false },
  });

  const template = generateWorkoutPlanTemplate(profileData);

  return tx.workoutPlan.create({
    data: {
      userId,
      name: template.name,
      description: template.description,
      experienceLevel: template.experienceLevel,
      workoutLocation: template.workoutLocation,
      daysPerWeek: template.daysPerWeek,
      isActive: true,
      days: {
        create: template.days.map((day) => ({
          dayNumber: day.dayNumber,
          dayLabel: day.dayLabel,
          title: day.title,
          focus: day.focus,
          isRestDay: day.isRestDay,
          estimatedMinutes: day.estimatedMinutes,
          exercises: {
            create: day.exercises.map((ex) => ({
              orderIndex: ex.orderIndex,
              name: ex.name,
              muscleGroup: ex.muscleGroup,
              sets: ex.sets,
              reps: ex.reps,
              restSeconds: ex.restSeconds,
              instructions: ex.instructions,
              equipment: ex.equipment,
            })),
          },
        })),
      },
    },
    include: {
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          exercises: { orderBy: { orderIndex: 'asc' } },
        },
      },
    },
  });
}

// GET /api/profile
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        profile: true,
      },
    });
    res.json({
      user: {
        ...user,
        onboardingCompleted: Boolean(user?.profile?.onboardingCompleted),
      },
    });
  })
);

// POST /api/profile/onboarding
router.post(
  '/onboarding',
  requireAuth,
  validate(onboardingSchema),
  asyncHandler(async (req, res) => {
    const { name, age, experienceLevel, workoutLocation, equipment, daysPerWeek, interests } =
      req.body;

    const result = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: req.user.id },
        data: { name },
      });

      const profile = await tx.userProfile.upsert({
        where: { userId: req.user.id },
        update: {
          age,
          experienceLevel,
          workoutLocation,
          equipment,
          daysPerWeek,
          interests,
          onboardingCompleted: true,
        },
        create: {
          userId: req.user.id,
          age,
          experienceLevel,
          workoutLocation,
          equipment,
          daysPerWeek,
          interests,
          onboardingCompleted: true,
        },
      });

      const plan = await createActivePlanForUser(tx, req.user.id, profile);
      return { profile, plan };
    });

    res.status(201).json({
      message: 'Preferences saved and workout plan generated.',
      user: {
        id: req.user.id,
        name,
        email: req.user.email,
        onboardingCompleted: true,
        profile: result.profile,
      },
      plan: result.plan,
    });
  })
);

// PUT /api/profile
router.put(
  '/',
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const { name, age, experienceLevel, workoutLocation, equipment, daysPerWeek, interests } =
      req.body;

    const updated = await prisma.$transaction(async (tx) => {
      if (name !== undefined) {
        await tx.user.update({
          where: { id: req.user.id },
          data: { name },
        });
      }

      const existingProfile = await tx.userProfile.findUnique({
        where: { userId: req.user.id },
      });

      let profile = existingProfile;
      const profileFields = {};
      if (age !== undefined) profileFields.age = age;
      if (experienceLevel !== undefined) profileFields.experienceLevel = experienceLevel;
      if (workoutLocation !== undefined) profileFields.workoutLocation = workoutLocation;
      if (equipment !== undefined) profileFields.equipment = equipment;
      if (daysPerWeek !== undefined) profileFields.daysPerWeek = daysPerWeek;
      if (interests !== undefined) profileFields.interests = interests;

      if (Object.keys(profileFields).length > 0) {
        if (existingProfile) {
          profile = await tx.userProfile.update({
            where: { userId: req.user.id },
            data: profileFields,
          });
        } else {
          profile = await tx.userProfile.create({
            data: {
              userId: req.user.id,
              age: age ?? 25,
              experienceLevel: experienceLevel ?? 'beginner',
              workoutLocation: workoutLocation ?? 'home',
              equipment: equipment ?? ['bodyweight'],
              daysPerWeek: daysPerWeek ?? 3,
              interests: interests ?? [],
              onboardingCompleted: true,
            },
          });
        }
      }

      const user = await tx.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, name: true, email: true, createdAt: true },
      });

      return {
        ...user,
        onboardingCompleted: Boolean(profile?.onboardingCompleted),
        profile,
      };
    });

    res.json({ message: 'Profile updated successfully.', user: updated });
  })
);

export default router;
