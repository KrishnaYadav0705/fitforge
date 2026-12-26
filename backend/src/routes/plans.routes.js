import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getTodayStr } from '../utils/dates.js';
import { createActivePlanForUser } from './profile.routes.js';

const router = Router();

const toggleExerciseSchema = z.object({
  completed: z.boolean(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const completeDaySchema = z.object({
  completed: z.boolean(),
  notes: z.string().trim().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const updatePlanSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(400).optional(),
});

async function getActivePlanWithCompletions(userId, dateStr) {
  const plan = await prisma.workoutPlan.findFirst({
    where: { userId, isActive: true },
    include: {
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          exercises: { orderBy: { orderIndex: 'asc' } },
        },
      },
    },
  });

  if (!plan) return null;

  const exerciseIds = plan.days.flatMap((d) => d.exercises.map((e) => e.id));
  const completions = await prisma.exerciseCompletion.findMany({
    where: {
      userId,
      exerciseId: { in: exerciseIds },
      completedDate: dateStr,
    },
    select: { exerciseId: true },
  });
  const completedSet = new Set(completions.map((c) => c.exerciseId));

  const dayIds = plan.days.map((d) => d.id);
  const todayHistories = await prisma.workoutHistory.findMany({
    where: {
      userId,
      workoutDayId: { in: dayIds },
      completedDate: dateStr,
    },
    select: { workoutDayId: true, notes: true },
  });
  const historyMap = new Map(todayHistories.map((h) => [h.workoutDayId, h]));

  return {
    ...plan,
    days: plan.days.map((day) => {
      const historyToday = historyMap.get(day.id);
      return {
        ...day,
        completedToday: Boolean(historyToday),
        notesToday: historyToday?.notes || '',
        exercises: day.exercises.map((ex) => ({
          ...ex,
          completedToday: completedSet.has(ex.id),
        })),
      };
    }),
  };
}

// GET /api/plans/current
router.get(
  '/current',
  requireAuth,
  asyncHandler(async (req, res) => {
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '')
      ? req.query.date
      : getTodayStr();
    const plan = await getActivePlanWithCompletions(req.user.id, dateStr);
    res.json({ plan, date: dateStr });
  })
);

// POST /api/plans/generate
router.post(
  '/generate',
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile) {
      return res.status(400).json({
        error: 'Please complete your fitness preferences before generating a plan.',
      });
    }

    await prisma.$transaction(async (tx) => {
      await createActivePlanForUser(tx, req.user.id, profile);
    });

    const plan = await getActivePlanWithCompletions(req.user.id, getTodayStr());
    res.status(201).json({
      message: 'New workout plan generated from your preferences.',
      plan,
    });
  })
);

// PATCH /api/plans/:planId
router.patch(
  '/:planId',
  requireAuth,
  validate(updatePlanSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.workoutPlan.findFirst({
      where: { id: req.params.planId, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Workout plan not found.' });
    }

    const updated = await prisma.workoutPlan.update({
      where: { id: existing.id },
      data: req.body,
    });
    res.json({ plan: updated });
  })
);

// PUT /api/plans/exercises/:exerciseId/complete
router.put(
  '/exercises/:exerciseId/complete',
  requireAuth,
  validate(toggleExerciseSchema),
  asyncHandler(async (req, res) => {
    const { completed, date } = req.body;
    const completedDate = date || getTodayStr();

    // Verify ownership via plan -> userId
    const exercise = await prisma.exercise.findFirst({
      where: {
        id: req.params.exerciseId,
        workoutDay: { plan: { userId: req.user.id } },
      },
      include: { workoutDay: { include: { exercises: { select: { id: true } } } } },
    });

    if (!exercise) {
      return res.status(404).json({ error: 'Exercise not found.' });
    }

    if (completed) {
      await prisma.exerciseCompletion.upsert({
        where: {
          userId_exerciseId_completedDate: {
            userId: req.user.id,
            exerciseId: exercise.id,
            completedDate,
          },
        },
        update: { completedAt: new Date() },
        create: {
          userId: req.user.id,
          exerciseId: exercise.id,
          completedDate,
        },
      });
    } else {
      await prisma.exerciseCompletion.deleteMany({
        where: {
          userId: req.user.id,
          exerciseId: exercise.id,
          completedDate,
        },
      });
    }

    const completedCount = await prisma.exerciseCompletion.count({
      where: {
        userId: req.user.id,
        exerciseId: { in: exercise.workoutDay.exercises.map((e) => e.id) },
        completedDate,
      },
    });

    res.json({
      exerciseId: exercise.id,
      completed,
      completedDate,
      dayExercisesCompleted: completedCount,
      dayTotalExercises: exercise.workoutDay.exercises.length,
    });
  })
);

// PUT /api/plans/days/:dayId/complete
router.put(
  '/days/:dayId/complete',
  requireAuth,
  validate(completeDaySchema),
  asyncHandler(async (req, res) => {
    const { completed, notes, date } = req.body;
    const completedDate = date || getTodayStr();

    const day = await prisma.workoutDay.findFirst({
      where: {
        id: req.params.dayId,
        plan: { userId: req.user.id },
      },
      include: { exercises: { select: { id: true } } },
    });

    if (!day) {
      return res.status(404).json({ error: 'Workout day not found.' });
    }

    if (day.isRestDay) {
      return res.status(400).json({ error: 'Rest days cannot be logged as completed workouts.' });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (completed) {
        // Also mark all exercises in this day as completed for that date
        for (const ex of day.exercises) {
          await tx.exerciseCompletion.upsert({
            where: {
              userId_exerciseId_completedDate: {
                userId: req.user.id,
                exerciseId: ex.id,
                completedDate,
              },
            },
            update: { completedAt: new Date() },
            create: {
              userId: req.user.id,
              exerciseId: ex.id,
              completedDate,
            },
          });
        }

        await tx.workoutDay.update({
          where: { id: day.id },
          data: { isCompleted: true, completedAt: new Date() },
        });

        const history = await tx.workoutHistory.upsert({
          where: {
            userId_workoutDayId_completedDate: {
              userId: req.user.id,
              workoutDayId: day.id,
              completedDate,
            },
          },
          update: {
            exercisesCompleted: day.exercises.length,
            totalExercises: day.exercises.length,
            notes: notes ?? undefined,
            completedAt: new Date(),
          },
          create: {
            userId: req.user.id,
            workoutDayId: day.id,
            workoutTitle: day.title,
            workoutFocus: day.focus,
            completedDate,
            exercisesCompleted: day.exercises.length,
            totalExercises: day.exercises.length,
            notes: notes || null,
          },
        });
        return { completed: true, history };
      } else {
        await tx.workoutDay.update({
          where: { id: day.id },
          data: { isCompleted: false, completedAt: null },
        });

        await tx.workoutHistory.deleteMany({
          where: {
            userId: req.user.id,
            workoutDayId: day.id,
            completedDate,
          },
        });

        return { completed: false, history: null };
      }
    });

    res.json({
      dayId: day.id,
      completedDate,
      ...result,
    });
  })
);

export default router;
