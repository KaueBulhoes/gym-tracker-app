import type { SessionRow } from '../types/database';
import type { WorkoutSession } from '../types/workout';

/**
 * Builds the session returned by `saveSession` without re-fetching it (B4):
 * the server only generates the session `id` and `created_at`; every other
 * field is what was sent. Children (weights, times, feedback) are returned as
 * sent, so any field added to them later (e.g. notes) flows through as well.
 */
export const buildSavedSession = (
  session: WorkoutSession,
  row: Pick<
    SessionRow,
    'id' | 'plan_id' | 'day_name' | 'started_at' | 'finished_at' | 'duration_seconds'
  >,
): WorkoutSession => ({
  ...session,
  id: row.id,
  planId: row.plan_id,
  dayName: row.day_name,
  startedAt: row.started_at,
  finishedAt: row.finished_at,
  durationSeconds: row.duration_seconds,
  exerciseWeights: session.exerciseWeights,
  exerciseDurations: session.exerciseDurations ?? [],
  feedback: session.feedback ?? null,
});
