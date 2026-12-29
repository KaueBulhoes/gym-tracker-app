import type { WorkoutSession } from '../types/workout';

/** Summary of one workout day for WorkoutOverview (2026-12-29). */
export type WorkoutDayStats = {
  completedCount: number;
  /** Whole seconds; null without sessions. */
  averageSeconds: number | null;
  /** ISO of the most recent session; null without sessions. */
  lastFinishedAt: string | null;
};

export const buildWorkoutDayStats = (
  sessions: WorkoutSession[],
  planId: string,
  dayName: string,
): WorkoutDayStats => {
  const daySessions = sessions.filter(s => s.planId === planId && s.dayName === dayName);
  if (daySessions.length === 0) {
    return { completedCount: 0, averageSeconds: null, lastFinishedAt: null };
  }
  const total = daySessions.reduce((sum, s) => sum + s.durationSeconds, 0);
  const lastFinishedAt = daySessions.reduce(
    (latest, s) => (s.finishedAt > latest ? s.finishedAt : latest),
    daySessions[0].finishedAt,
  );
  return {
    completedCount: daySessions.length,
    averageSeconds: Math.round(total / daySessions.length),
    lastFinishedAt,
  };
};

/** "45 min", "1h 05min"; "-" without data. */
export const formatAverageDuration = (seconds: number | null): string => {
  if (seconds === null) {
    return '-';
  }
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}min`;
};

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/**
 * Date of the last workout, by local calendar day: "hoje", "ontem",
 * "há 3d" (up to 6 days), then "12/11" (or "12/11/25" in another year).
 */
export const formatLastWorkout = (iso: string | null, now: Date): string => {
  if (!iso) {
    return '-';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
  if (days <= 0) {
    return 'hoje';
  }
  if (days === 1) {
    return 'ontem';
  }
  if (days < 7) {
    return `há ${days}d`;
  }
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  if (date.getFullYear() === now.getFullYear()) {
    return `${dd}/${mm}`;
  }
  return `${dd}/${mm}/${String(date.getFullYear()).slice(-2)}`;
};
