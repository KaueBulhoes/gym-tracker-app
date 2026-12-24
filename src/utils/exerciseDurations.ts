import type { ExerciseDuration } from '../types/workout';

/**
 * Recorded (frozen) per-exercise times of the active workout, keyed by
 * exercise id. Every exercise of a conjugated pair gets the same value.
 */

export const recordDuration = (
  durations: Record<string, number>,
  exerciseIds: string[],
  seconds: number,
): Record<string, number> => {
  const next = { ...durations };
  exerciseIds.forEach(id => {
    next[id] = seconds;
  });
  return next;
};

export const clearDuration = (
  durations: Record<string, number>,
  exerciseIds: string[],
): Record<string, number> => {
  const next = { ...durations };
  exerciseIds.forEach(id => {
    delete next[id];
  });
  return next;
};

/**
 * Returns the recorded duration shared by a group, or null when none of the
 * group's exercises has a recorded time.
 */
export const getRecordedDuration = (
  durations: Record<string, number> | undefined,
  exerciseIds: string[],
): number | null => {
  if (!durations) {
    return null;
  }
  for (const id of exerciseIds) {
    const value = durations[id];
    if (typeof value === 'number') {
      return value;
    }
  }
  return null;
};

/**
 * Converts the active workout durations (keyed by exercise id) into session
 * rows keyed by exercise name. Exercises without a recorded time are skipped.
 */
export const buildSessionExerciseDurations = (
  durations: Record<string, number> | undefined,
  exercises: { id: string; name: string }[],
): ExerciseDuration[] => {
  if (!durations) {
    return [];
  }
  return exercises
    .filter(ex => typeof durations[ex.id] === 'number')
    .map(ex => ({
      exerciseName: ex.name,
      durationSeconds: Math.max(0, Math.round(durations[ex.id])),
    }));
};
