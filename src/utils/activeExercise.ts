import type { ActiveWorkout, ExerciseTimer, TimedGroup } from '../types/workout';
import { clearDuration, getRecordedDuration, recordDuration } from './exerciseDurations';
import {
  computeExerciseSeconds,
  pauseExerciseTimer,
  readExerciseTimers,
  reopenExerciseTiming,
  resumeExerciseTimer,
  withoutTimer,
} from './exerciseTimer';

/**
 * Pure rules for the active exercise (F3/F4, 2026-12-23). Only one exercise
 * group is active (the one whose play was pressed) and only its timer runs;
 * every other timer stays paused with its accumulated time.
 */

type TimingSource = Pick<
  ActiveWorkout,
  'isPaused' | 'activeGroupId' | 'exerciseTimer' | 'exerciseTimers' | 'exerciseDurations'
>;

export type ActiveTimingPatch = Partial<
  Pick<
    ActiveWorkout,
    'activeGroupId' | 'exerciseTimer' | 'exerciseTimers' | 'exerciseDurations' | 'completedSets'
  >
>;

/** Group with the set count of each exercise (needed to mark every set). */
export type ProgressGroup = {
  id: string;
  exercises: { id: string; totalSets: number }[];
};

export type PlayState = 'idle' | 'active' | 'done';

const timersPatch = (timers: Record<string, ExerciseTimer>) => ({
  exerciseTimers: timers,
  // Legacy single-timer field: cleared once the multi-timer map is written.
  exerciseTimer: null,
});

/** True when the timer must be running: active group and workout not paused. */
const shouldRun = (groupId: string, activeGroupId: string | null, isPaused: boolean) =>
  !isPaused && groupId === activeGroupId;

/** Pauses every timer except the active one, which runs unless the workout is paused. */
export const syncTimersWithActive = (
  timers: Record<string, ExerciseTimer>,
  activeGroupId: string | null,
  isPaused: boolean,
  now: number,
): Record<string, ExerciseTimer> => {
  const next: Record<string, ExerciseTimer> = {};
  Object.entries(timers).forEach(([groupId, timer]) => {
    next[groupId] = shouldRun(groupId, activeGroupId, isPaused)
      ? resumeExerciseTimer(timer, now)
      : pauseExerciseTimer(timer, now);
  });
  return next;
};

/** True when some timer runs/stops against the rule above. */
export const timersOutOfSync = (
  timers: Record<string, ExerciseTimer>,
  activeGroupId: string | null,
  isPaused: boolean,
): boolean =>
  Object.entries(timers).some(
    ([groupId, timer]) =>
      shouldRun(groupId, activeGroupId, isPaused) !== (timer.resumedAt != null),
  );

/**
 * Play: the group becomes the active one. The previous active pauses (keeps
 * its time); this group's timer starts, continues, or picks up a recorded time.
 */
export const startExerciseTiming = (
  workout: TimingSource,
  group: TimedGroup,
  now: number,
): ActiveTimingPatch => {
  const reopened = reopenExerciseTiming(
    readExerciseTimers(workout),
    workout.exerciseDurations ?? {},
    group,
    workout.isPaused,
    now,
  );
  return {
    activeGroupId: group.id,
    ...timersPatch(syncTimersWithActive(reopened.timers, group.id, workout.isPaused, now)),
    exerciseDurations: reopened.durations,
  };
};

/** Records the time of a completed group and leaves active if it was. */
export const completeExerciseTiming = (
  workout: TimingSource,
  group: TimedGroup,
  now: number,
): ActiveTimingPatch => {
  const timers = readExerciseTimers(workout);
  const timer = timers[group.id];
  const activeGroupId = workout.activeGroupId === group.id ? null : workout.activeGroupId;
  if (!timer) {
    return activeGroupId === workout.activeGroupId ? {} : { activeGroupId };
  }
  return {
    activeGroupId,
    ...timersPatch(withoutTimer(timers, group.id)),
    exerciseDurations: recordDuration(
      workout.exerciseDurations ?? {},
      group.exerciseIds,
      computeExerciseSeconds(timer, now),
    ),
  };
};

/**
 * B3 after F3: a set of a completed group was unchecked. The recorded time
 * turns back into a timer. The group becomes active only when no other one
 * is; otherwise its timer stays paused (no silent switch of the active one).
 * A group that was never timed (completed without play) gets no timer.
 */
export const reopenAfterUncheck = (
  workout: TimingSource,
  group: TimedGroup,
  now: number,
): ActiveTimingPatch => {
  const wasTimed =
    readExerciseTimers(workout)[group.id] !== undefined ||
    getRecordedDuration(workout.exerciseDurations, group.exerciseIds) !== null;
  if (!wasTimed) {
    // Completed without ever pressing play: there is no time to restore.
    return {};
  }
  if (workout.activeGroupId === null || workout.activeGroupId === group.id) {
    return startExerciseTiming(workout, group, now);
  }
  const reopened = reopenExerciseTiming(
    readExerciseTimers(workout),
    workout.exerciseDurations ?? {},
    group,
    true,
    now,
  );
  return { ...timersPatch(reopened.timers), exerciseDurations: reopened.durations };
};

const toTimed = (group: ProgressGroup): TimedGroup => ({
  id: group.id,
  exerciseIds: group.exercises.map(ex => ex.id),
});

/** F4 "Finalizar exercício": marks the missing sets and records the time. */
export const finishExerciseProgress = (
  workout: TimingSource & Pick<ActiveWorkout, 'completedSets'>,
  group: ProgressGroup,
  now: number,
): ActiveTimingPatch => {
  const completedSets = { ...workout.completedSets };
  group.exercises.forEach(ex => {
    completedSets[ex.id] = Array.from({ length: ex.totalSets }, (_, i) => i);
  });
  return { ...completeExerciseTiming(workout, toTimed(group), now), completedSets };
};

/**
 * F4 "Zerar exercício": unchecks the group's sets and discards its time.
 * Weights and notes are user data and stay untouched.
 */
export const resetExerciseProgress = (
  workout: TimingSource & Pick<ActiveWorkout, 'completedSets'>,
  group: ProgressGroup,
): ActiveTimingPatch => {
  const completedSets = { ...workout.completedSets };
  const exerciseIds = group.exercises.map(ex => ex.id);
  exerciseIds.forEach(id => {
    completedSets[id] = [];
  });
  return {
    completedSets,
    activeGroupId: workout.activeGroupId === group.id ? null : workout.activeGroupId,
    ...timersPatch(withoutTimer(readExerciseTimers(workout), group.id)),
    exerciseDurations: clearDuration(workout.exerciseDurations ?? {}, exerciseIds),
  };
};

export const getPlayState = (
  groupId: string,
  activeGroupId: string | null,
  done: boolean,
): PlayState => {
  if (done) {
    return 'done';
  }
  return groupId === activeGroupId ? 'active' : 'idle';
};
