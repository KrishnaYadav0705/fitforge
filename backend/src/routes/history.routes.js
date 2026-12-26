import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getCurrentWeekDates } from '../utils/dates.js';

const router = Router();

const updateNoteSchema = z.object({
  notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
});

// GET /api/history?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    const where = { userId: req.user.id };

    if (from || to) {
      where.completedDate = {};
      if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) where.completedDate.gte = from;
      if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) where.completedDate.lte = to;
    }

    const [histories, totalCompleted, exerciseCompletions] = await Promise.all([
      prisma.workoutHistory.findMany({
        where,
        orderBy: [{ completedDate: 'desc' }, { completedAt: 'desc' }],
      }),
      prisma.workoutHistory.count({ where: { userId: req.user.id } }),
      prisma.exerciseCompletion.findMany({
        where: {
          userId: req.user.id,
          ...(where.completedDate ? { completedDate: where.completedDate } : {}),
        },
        orderBy: { completedAt: 'desc' },
        take: 40,
        include: {
          exercise: {
            select: { name: true, muscleGroup: true, sets: true, reps: true },
          },
        },
      }),
    ]);

    // Weekly activity chart for the current week (Mon..Sun)
    const weekDates = getCurrentWeekDates();
    const weekDateList = weekDates.map((w) => w.date);
    const [weekHistories, weekExercises] = await Promise.all([
      prisma.workoutHistory.findMany({
        where: { userId: req.user.id, completedDate: { in: weekDateList } },
        select: { completedDate: true },
      }),
      prisma.exerciseCompletion.findMany({
        where: { userId: req.user.id, completedDate: { in: weekDateList } },
        select: { completedDate: true },
      }),
    ]);

    const workoutCountByDate = new Map();
    for (const h of weekHistories) {
      workoutCountByDate.set(h.completedDate, (workoutCountByDate.get(h.completedDate) || 0) + 1);
    }
    const exerciseCountByDate = new Map();
    for (const e of weekExercises) {
      exerciseCountByDate.set(e.completedDate, (exerciseCountByDate.get(e.completedDate) || 0) + 1);
    }

    const weeklyActivity = weekDates.map((d) => ({
      day: d.dayLabel,
      date: d.date,
      workouts: workoutCountByDate.get(d.date) || 0,
      exercises: exerciseCountByDate.get(d.date) || 0,
    }));

    res.json({
      totalCompleted,
      histories,
      exerciseCompletions: exerciseCompletions.map((c) => ({
        id: c.id,
        completedDate: c.completedDate,
        completedAt: c.completedAt,
        exerciseName: c.exercise.name,
        muscleGroup: c.exercise.muscleGroup,
        sets: c.exercise.sets,
        reps: c.exercise.reps,
      })),
      weeklyActivity,
    });
  })
);

// PATCH /api/history/:id/note
router.patch(
  '/:id/note',
  requireAuth,
  validate(updateNoteSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.workoutHistory.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Workout history entry not found.' });
    }

    const updated = await prisma.workoutHistory.update({
      where: { id: existing.id },
      data: { notes: req.body.notes },
    });

    res.json({ entry: updated });
  })
);

export default router;
