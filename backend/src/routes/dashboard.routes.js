import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getCurrentWeekDates, getTodayDayNumber, getTodayStr } from '../utils/dates.js';
import { calculateStreak } from '../utils/stats.js';

const router = Router();

// GET /api/dashboard
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const todayStr = getTodayStr();
    const todayDayNumber = getTodayDayNumber();
    const weekDates = getCurrentWeekDates();
    const weekDateList = weekDates.map((d) => d.date);

    const [activePlan, allHistoryDates, totalCompletedWorkouts, recentActivity, weekHistories, weekExercises] =
      await Promise.all([
        prisma.workoutPlan.findFirst({
          where: { userId, isActive: true },
          include: {
            days: {
              orderBy: { dayNumber: 'asc' },
              include: {
                exercises: { orderBy: { orderIndex: 'asc' } },
              },
            },
          },
        }),
        prisma.workoutHistory.findMany({
          where: { userId },
          select: { completedDate: true },
          orderBy: { completedDate: 'desc' },
        }),
        prisma.workoutHistory.count({ where: { userId } }),
        prisma.workoutHistory.findMany({
          where: { userId },
          orderBy: [{ completedDate: 'desc' }, { completedAt: 'desc' }],
          take: 5,
        }),
        prisma.workoutHistory.findMany({
          where: { userId, completedDate: { in: weekDateList } },
          select: { completedDate: true },
        }),
        prisma.exerciseCompletion.findMany({
          where: { userId, completedDate: { in: weekDateList } },
          select: { completedDate: true },
        }),
      ]);

    const currentStreak = calculateStreak(allHistoryDates.map((h) => h.completedDate));

    // Today's workout from active plan
    let todayWorkout = null;
    if (activePlan) {
      const day = activePlan.days.find((d) => d.dayNumber === todayDayNumber) || activePlan.days[0];
      if (day) {
        const completedToday = await prisma.exerciseCompletion.count({
          where: {
            userId,
            exerciseId: { in: day.exercises.map((e) => e.id) },
            completedDate: todayStr,
          },
        });
        const historyToday = await prisma.workoutHistory.findFirst({
          where: { userId, workoutDayId: day.id, completedDate: todayStr },
        });
        todayWorkout = {
          id: day.id,
          dayLabel: day.dayLabel,
          title: day.title,
          focus: day.focus,
          isRestDay: day.isRestDay,
          estimatedMinutes: day.estimatedMinutes,
          totalExercises: day.exercises.length,
          completedExercises: completedToday,
          completedToday: Boolean(historyToday),
        };
      }
    }

    const workoutsThisWeek = new Set(weekHistories.map((h) => h.completedDate)).size;
    const weeklyTarget = activePlan?.daysPerWeek || req.user.profile?.daysPerWeek || 0;
    const weeklyCompletionPct =
      weeklyTarget > 0 ? Math.min(100, Math.round((workoutsThisWeek / weeklyTarget) * 100)) : 0;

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
      isToday: d.date === todayStr,
    }));

    res.json({
      userName: req.user.name,
      hasPlan: Boolean(activePlan),
      planName: activePlan?.name || null,
      todayDate: todayStr,
      stats: {
        totalCompletedWorkouts,
        currentStreak,
        workoutsThisWeek,
        weeklyTarget,
        weeklyCompletionPct,
      },
      todayWorkout,
      weeklyActivity,
      recentActivity,
    });
  })
);

export default router;
