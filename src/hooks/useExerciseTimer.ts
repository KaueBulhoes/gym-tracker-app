import { useCallback, useEffect } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  clearDuration,
  computeExerciseSeconds,
  createExerciseTimer,
  getRecordedDuration,
  pauseExerciseTimer,
  recordDuration,
  resumeExerciseTimer,
} from '../utils/exerciseTimer';

export type TimedGroup = {
  id: string;
  exerciseIds: string[];
};

/**
 * Per-exercise stopwatch for the active workout accordion.
 * State lives in workoutStore.activeWorkout (persisted in AsyncStorage);
 * this hook only exposes the rules (open → start, close → reset,
 * done → record, workout paused → paused).
 */
export const useExerciseTimer = () => {
  const timer = useWorkoutStore(s => s.activeWorkout?.exerciseTimer ?? null);
  const durations = useWorkoutStore(s => s.activeWorkout?.exerciseDurations);
  const isPaused = useWorkoutStore(s => s.activeWorkout?.isPaused ?? false);
  const updateExerciseTiming = useWorkoutStore(s => s.updateExerciseTiming);

  const getRecorded = useCallback(
    (group: TimedGroup): number | null =>
      getRecordedDuration(durations, group.exerciseIds),
    [durations],
  );

  /** Called whenever the expanded accordion changes (null = all closed). */
  const handleExpandedChange = useCallback(
    (group: TimedGroup | null, groupDone: boolean) => {
      updateExerciseTiming(current => {
        const existing = current.exerciseTimer ?? null;
        if (!group || groupDone) {
          return { exerciseTimer: null };
        }
        if (existing?.groupId === group.id) {
          return {};
        }
        if (getRecordedDuration(current.exerciseDurations, group.exerciseIds) !== null) {
          return { exerciseTimer: null };
        }
        return {
          exerciseTimer: createExerciseTimer(group.id, current.isPaused, Date.now()),
        };
      });
    },
    [updateExerciseTiming],
  );

  /** Stops the running timer of the group and records its time. */
  const completeGroup = useCallback(
    (group: TimedGroup) => {
      updateExerciseTiming(current => {
        const existing = current.exerciseTimer;
        if (!existing || existing.groupId !== group.id) {
          return {};
        }
        const seconds = computeExerciseSeconds(existing, Date.now());
        return {
          exerciseTimer: null,
          exerciseDurations: recordDuration(
            current.exerciseDurations ?? {},
            group.exerciseIds,
            seconds,
          ),
        };
      });
    },
    [updateExerciseTiming],
  );

  /** Discards the recorded time; restarts from 0 if the accordion is open. */
  const discardGroup = useCallback(
    (group: TimedGroup, isExpanded: boolean) => {
      updateExerciseTiming(current => ({
        exerciseDurations: clearDuration(
          current.exerciseDurations ?? {},
          group.exerciseIds,
        ),
        exerciseTimer: isExpanded
          ? createExerciseTimer(group.id, current.isPaused, Date.now())
          : current.exerciseTimer ?? null,
      }));
    },
    [updateExerciseTiming],
  );

  const pause = useCallback(() => {
    updateExerciseTiming(current =>
      current.exerciseTimer
        ? { exerciseTimer: pauseExerciseTimer(current.exerciseTimer, Date.now()) }
        : {},
    );
  }, [updateExerciseTiming]);

  const resume = useCallback(() => {
    updateExerciseTiming(current =>
      current.exerciseTimer
        ? { exerciseTimer: resumeExerciseTimer(current.exerciseTimer, Date.now()) }
        : {},
    );
  }, [updateExerciseTiming]);

  // Safety net: keep the exercise timer in sync with the workout pause state
  // even if the workout was paused/resumed from somewhere else.
  const isRunning = timer?.resumedAt != null;
  useEffect(() => {
    if (!timer) {
      return;
    }
    if (isPaused && isRunning) {
      pause();
    } else if (!isPaused && !isRunning) {
      resume();
    }
  }, [isPaused, isRunning, pause, resume, timer]);

  return {
    timer,
    getRecorded,
    handleExpandedChange,
    completeGroup,
    discardGroup,
    pause,
    resume,
  };
};
