import { useCallback, useEffect, useMemo } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import type { ExerciseTimer, TimedGroup } from '../types/workout';
import {
  completeExerciseTiming,
  reopenAfterUncheck,
  startExerciseTiming,
  syncTimersWithActive,
  timersOutOfSync,
} from '../utils/activeExercise';
import { getRecordedDuration } from '../utils/exerciseDurations';
import { readExerciseTimers } from '../utils/exerciseTimer';

export type { TimedGroup };

/**
 * Per-exercise stopwatches for the active workout accordion (F3, 2026-12-23).
 * State lives in workoutStore.activeWorkout (persisted in AsyncStorage);
 * this hook only exposes the rules:
 * - opening/closing an accordion never touches the timers;
 * - play makes a group the active one: its timer starts (or continues) and
 *   the previous active timer pauses, keeping its time;
 * - only the active group's timer runs; every other timer stays paused;
 * - completing the exercise records the time and clears the active one;
 *   unchecking one of its sets turns that time back into a timer (reopenGroup);
 * - pausing the workout pauses every timer.
 */
export const useExerciseTimer = () => {
  const storedTimers = useWorkoutStore(s => s.activeWorkout?.exerciseTimers);
  const legacyTimer = useWorkoutStore(s => s.activeWorkout?.exerciseTimer);
  const durations = useWorkoutStore(s => s.activeWorkout?.exerciseDurations);
  const activeGroupId = useWorkoutStore(s => s.activeWorkout?.activeGroupId ?? null);
  const isPaused = useWorkoutStore(s => s.activeWorkout?.isPaused ?? false);
  const updateExerciseTiming = useWorkoutStore(s => s.updateExerciseTiming);

  const timers = useMemo(
    () => readExerciseTimers({ exerciseTimers: storedTimers, exerciseTimer: legacyTimer }),
    [legacyTimer, storedTimers],
  );

  const getTimer = useCallback(
    (groupId: string): ExerciseTimer | null => timers[groupId] ?? null,
    [timers],
  );

  const getRecorded = useCallback(
    (group: TimedGroup): number | null =>
      getRecordedDuration(durations, group.exerciseIds),
    [durations],
  );

  /** Play: the group becomes the active exercise. */
  const start = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => startExerciseTiming(current, group, Date.now()));
    },
    [updateExerciseTiming],
  );

  /** Stops the group's timer, records its time and clears it as active. */
  const completeGroup = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => completeExerciseTiming(current, group, Date.now()));
    },
    [updateExerciseTiming],
  );

  /** Reopens a completed group: its recorded time keeps counting (B3). */
  const reopenGroup = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => reopenAfterUncheck(current, group, Date.now()));
    },
    [updateExerciseTiming],
  );

  const syncTimers = useCallback(
    (paused: boolean) => {
      updateExerciseTiming(current => ({
        exerciseTimers: syncTimersWithActive(
          readExerciseTimers(current),
          current.activeGroupId,
          paused,
          Date.now(),
        ),
        exerciseTimer: null,
      }));
    },
    [updateExerciseTiming],
  );

  const pause = useCallback(() => syncTimers(true), [syncTimers]);
  const resume = useCallback(() => syncTimers(false), [syncTimers]);

  // Safety net: keep the timers in line with the active exercise and the
  // workout pause state (pause/resume from elsewhere, payloads saved before
  // F3 where several timers could be running at once).
  const outOfSync = timersOutOfSync(timers, activeGroupId, isPaused);
  useEffect(() => {
    if (outOfSync) {
      syncTimers(isPaused);
    }
  }, [isPaused, outOfSync, syncTimers]);

  return {
    timers,
    activeGroupId,
    getTimer,
    getRecorded,
    start,
    completeGroup,
    reopenGroup,
    pause,
    resume,
  };
};
