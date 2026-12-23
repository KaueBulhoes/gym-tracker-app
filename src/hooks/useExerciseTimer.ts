import { useCallback, useEffect, useMemo } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import type { ActiveWorkout, ExerciseTimer } from '../types/workout';
import {
  clearDuration,
  computeExerciseSeconds,
  createExerciseTimer,
  getRecordedDuration,
  mapExerciseTimers,
  pauseExerciseTimer,
  readExerciseTimers,
  recordDuration,
  reopenExerciseTiming,
  resumeExerciseTimer,
  shouldKeepTimerOnClose,
  withoutTimer,
} from '../utils/exerciseTimer';

export type TimedGroup = {
  id: string;
  exerciseIds: string[];
};

/** Group whose accordion is being closed, with how many sets are done. */
export type ClosingGroup = {
  group: TimedGroup;
  completedSetCount: number;
};

const timersPatch = (timers: Record<string, ExerciseTimer>) => ({
  exerciseTimers: timers,
  // Legacy single-timer field: cleared once the multi-timer map is written.
  exerciseTimer: null,
});

const timersOf = (workout: ActiveWorkout) => readExerciseTimers(workout);

/**
 * Per-exercise stopwatches for the active workout accordion.
 * State lives in workoutStore.activeWorkout (persisted in AsyncStorage);
 * this hook only exposes the rules:
 * - opening an accordion starts its timer;
 * - closing it resets the timer only if no set was done yet; an exercise in
 *   progress keeps counting while collapsed (several can run at once);
 * - completing the exercise records the time; unchecking one of its sets
 *   turns that time back into a running timer (reopenGroup);
 * - pausing the workout pauses every timer.
 */
export const useExerciseTimer = () => {
  const storedTimers = useWorkoutStore(s => s.activeWorkout?.exerciseTimers);
  const legacyTimer = useWorkoutStore(s => s.activeWorkout?.exerciseTimer);
  const durations = useWorkoutStore(s => s.activeWorkout?.exerciseDurations);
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

  /** Called whenever the expanded accordion changes. */
  const handleExpandedChange = useCallback(
    (closing: ClosingGroup | null, opening: TimedGroup | null, openingDone: boolean) => {
      updateExerciseTiming(current => {
        let next = timersOf(current);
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
          getRecordedDuration(current.exerciseDurations, opening.exerciseIds) === null;
        if (opening && canStart) {
          next = {
            ...next,
            [opening.id]: createExerciseTimer(opening.id, current.isPaused, Date.now()),
          };
        }
        return timersPatch(next);
      });
    },
    [updateExerciseTiming],
  );

  /** Stops the group's timer and records its time. */
  const completeGroup = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => {
        const all = timersOf(current);
        const existing = all[group.id];
        if (!existing) {
          return {};
        }
        return {
          ...timersPatch(withoutTimer(all, group.id)),
          exerciseDurations: recordDuration(
            current.exerciseDurations ?? {},
            group.exerciseIds,
            computeExerciseSeconds(existing, Date.now()),
          ),
        };
      });
    },
    [updateExerciseTiming],
  );

  /** Discards the recorded time; restarts from 0 if the accordion is open. */
  const discardGroup = useCallback(
    (group: TimedGroup, isExpanded: boolean) => {
      updateExerciseTiming(current => {
        const all = withoutTimer(timersOf(current), group.id);
        return {
          ...timersPatch(
            isExpanded
              ? { ...all, [group.id]: createExerciseTimer(group.id, current.isPaused, Date.now()) }
              : all,
          ),
          exerciseDurations: clearDuration(current.exerciseDurations ?? {}, group.exerciseIds),
        };
      });
    },
    [updateExerciseTiming],
  );

  /** Reopens a completed group: its recorded time keeps counting (B3). */
  const reopenGroup = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => {
        const reopened = reopenExerciseTiming(
          timersOf(current),
          current.exerciseDurations ?? {},
          group,
          current.isPaused,
          Date.now(),
        );
        return {
          ...timersPatch(reopened.timers),
          exerciseDurations: reopened.durations,
        };
      });
    },
    [updateExerciseTiming],
  );

  /** Drops timers of collapsed groups that no longer have any set done. */
  const dropIdleTimers = useCallback(
    (groupIds: string[]) => {
      if (groupIds.length === 0) {
        return;
      }
      updateExerciseTiming(current => {
        let next = timersOf(current);
        groupIds.forEach(id => {
          next = withoutTimer(next, id);
        });
        return timersPatch(next);
      });
    },
    [updateExerciseTiming],
  );

  const pause = useCallback(() => {
    updateExerciseTiming(current =>
      timersPatch(mapExerciseTimers(timersOf(current), t => pauseExerciseTimer(t, Date.now()))),
    );
  }, [updateExerciseTiming]);

  const resume = useCallback(() => {
    updateExerciseTiming(current =>
      timersPatch(mapExerciseTimers(timersOf(current), t => resumeExerciseTimer(t, Date.now()))),
    );
  }, [updateExerciseTiming]);

  // Safety net: keep the timers in sync with the workout pause state even if
  // the workout was paused/resumed from somewhere else.
  const timerList = Object.values(timers);
  const anyRunning = timerList.some(t => t.resumedAt != null);
  const anyStopped = timerList.some(t => t.resumedAt == null);
  useEffect(() => {
    if (isPaused && anyRunning) {
      pause();
    } else if (!isPaused && anyStopped) {
      resume();
    }
  }, [anyRunning, anyStopped, isPaused, pause, resume]);

  return {
    timers,
    getTimer,
    getRecorded,
    handleExpandedChange,
    completeGroup,
    discardGroup,
    dropIdleTimers,
    reopenGroup,
    pause,
    resume,
  };
};
