import { addDaysISO, todayISO } from "./dates";

export type DailyStreak = {
  count: number;
  lastCompletedISO: string | null; // YYYY-MM-DD
};

/**
 * streak = number of consecutive days where you completed >= 1 todo.
 * Update this when a completion happens.
 */
export function updateDailyStreak(prev: DailyStreak, completionISO?: string): DailyStreak {
  const day = completionISO ?? todayISO();

  if (!prev.lastCompletedISO) {
    return { count: 1, lastCompletedISO: day };
  }

  if (prev.lastCompletedISO === day) {
    // already counted today
    return prev;
  }

  const expectedNext = addDaysISO(prev.lastCompletedISO, 1);
  if (expectedNext === day) {
    return { count: prev.count + 1, lastCompletedISO: day };
  }

  return { count: 1, lastCompletedISO: day };
}
