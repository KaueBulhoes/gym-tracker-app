import type { ExerciseTimer, TimedGroup } from '../types/workout';
import { clearDuration, getRecordedDuration } from './exerciseDurations';

/**
 * Pure helpers for the per-exercise stopwatch.
 * All time math is timestamp based so the timer keeps counting while
 * the app is in background or closed (no +1/s counters).
 */

const toIso = (now: number): string => new Date(now).toISOString();

/** Exact elapsed seconds (with fractions) — used to accumulate across pauses. */
const computeExactExerciseSeconds = (
  timer: ExerciseTimer,
  now: number,
): number => {
  if (!timer.resumedAt) {
    return Math.max(0, timer.accumulatedSeconds);
  }
  const resumedAtMs = Date.parse(timer.resumedAt);
  const running = Number.isNaN(resumedAtMs)
    ? 0
    : Math.max(0, (now - resumedAtMs) / 1000);
  return Math.max(0, timer.accumulatedSeconds + running);
};

/** Whole seconds for display and persistence. */
export const computeExerciseSeconds = (
  timer: ExerciseTimer,
  now: number,
): number => Math.floor(computeExactExerciseSeconds(timer, now));

export const createExerciseTimer = (
  groupId: string,
  isPaused: boolean,
  now: number,
): ExerciseTimer => ({
  groupId,
  accumulatedSeconds: 0,
  resumedAt: isPaused ? null : toIso(now),
});

export const pauseExerciseTimer = (
  timer: ExerciseTimer,
  now: number,
): ExerciseTimer => {
  if (!timer.resumedAt) {
    return timer;
  }
  return {
    ...timer,
    accumulatedSeconds: computeExactExerciseSeconds(timer, now),
    resumedAt: null,
  };
};

export const resumeExerciseTimer = (
  timer: ExerciseTimer,
  now: number,
): ExerciseTimer => {
  if (timer.resumedAt) {
    return timer;
  }
  return { ...timer, resumedAt: toIso(now) };
};

/**
 * Reads the per-group timers, migrating the legacy single-timer field
 * (`exerciseTimer`) used before multiple timers were supported.
 */
export const readExerciseTimers = (workout: {
  exerciseTimer?: ExerciseTimer | null;
  exerciseTimers?: Record<string, ExerciseTimer>;
}): Record<string, ExerciseTimer> => {
  if (workout.exerciseTimers) {
    return workout.exerciseTimers;
  }
  const legacy = workout.exerciseTimer;
  return legacy ? { [legacy.groupId]: legacy } : {};
};

export const mapExerciseTimers = (
  timers: Record<string, ExerciseTimer>,
  fn: (timer: ExerciseTimer) => ExerciseTimer,
): Record<string, ExerciseTimer> => {
  const next: Record<string, ExerciseTimer> = {};
  Object.entries(timers).forEach(([groupId, timer]) => {
    next[groupId] = fn(timer);
  });
  return next;
};

export const withoutTimer = (
  timers: Record<string, ExerciseTimer>,
  groupId: string,
): Record<string, ExerciseTimer> => {
  if (!(groupId in timers)) {
    return timers;
  }
  const next = { ...timers };
  delete next[groupId];
  return next;
};

/**
 * A timer is kept when its accordion closes only if the exercise is in
 * progress (at least one set done). Otherwise closing it resets the time.
 */
export const shouldKeepTimerOnClose = (completedSetCount: number): boolean =>
  completedSetCount > 0;

/** Group whose accordion is being closed, with how many sets are done. */
export type ClosingGroup = {
  group: TimedGroup;
  completedSetCount: number;
};

/**
 * Timers after the expanded accordion changes: the closing group loses its
 * timer if no set was done; the opening group starts one if it has none,
 * is not done and has no recorded time.
 */
export const applyExpandedChange = (
  timers: Record<string, ExerciseTimer>,
  workout: { isPaused: boolean; exerciseDurations?: Record<string, number> },
  closing: ClosingGroup | null,
  opening: TimedGroup | null,
  openingDone: boolean,
  now: number,
): Record<string, ExerciseTimer> => {
  let next = timers;
  if (
    closing &&
    closing.group.id !== opening?.id &&
    !shouldKeepTimerOnClose(closing.completedSetCount)
  ) {
    next = withoutTimer(next, closing.group.id);
  }
  const canStart =
    opening &&
    !openingDone &&
    !next[opening.id] &&
    getRecordedDuration(workout.exerciseDurations, opening.exerciseIds) === null;
  if (opening && canStart) {
    next = { ...next, [opening.id]: createExerciseTimer(opening.id, workout.isPaused, now) };
  }
  return next;
};

/**
 * Reopens a completed group (one of its sets was unchecked): the recorded
 * time turns back into a timer that continues from it, so no time is lost.
 * Without a recorded time the timer starts from zero; an existing timer is kept.
 */
export const reopenExerciseTiming = (
  timers: Record<string, ExerciseTimer>,
  durations: Record<string, number>,
  group: TimedGroup,
  isPaused: boolean,
  now: number,
): { timers: Record<string, ExerciseTimer>; durations: Record<string, number> } => {
  const recorded = getRecordedDuration(durations, group.exerciseIds);
  const timer = timers[group.id] ?? {
    ...createExerciseTimer(group.id, isPaused, now),
    accumulatedSeconds: Math.max(0, recorded ?? 0),
  };
  return {
    timers: { ...timers, [group.id]: timer },
    durations: clearDuration(durations, group.exerciseIds),
  };
};

export const formatExerciseTime = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
};
