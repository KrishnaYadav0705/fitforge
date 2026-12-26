import { getTodayStr, shiftDateStr } from './dates.js';

/**
 * Calculate consecutive day workout streak ending today or yesterday.
 * Uses unique completedDate strings (YYYY-MM-DD) from WorkoutHistory.
 */
export function calculateStreak(completedDates) {
  if (!completedDates || completedDates.length === 0) return 0;

  const uniqueDates = new Set(completedDates);
  const today = getTodayStr();
  const yesterday = shiftDateStr(today, -1);

  let cursor = null;
  if (uniqueDates.has(today)) {
    cursor = today;
  } else if (uniqueDates.has(yesterday)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (uniqueDates.has(cursor)) {
    streak += 1;
    cursor = shiftDateStr(cursor, -1);
  }
  return streak;
}
