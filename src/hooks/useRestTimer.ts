import { useCallback, useEffect } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import { computeRestRemainingSeconds } from '../utils/workoutTimer';
import { useClockTick } from './useClockTick';

interface RestTimer {
  remainingSeconds: number;
  /** Rest collapsed into the header box (F2). */
  isMinimized: boolean;
  startRest: (seconds: number) => void;
  skipRest: () => void;
  minimizeRest: () => void;
  expandRest: () => void;
}

/**
 * Rest countdown stored in the active workout (`rest.endsAt`), so it keeps
 * counting in background and survives leaving the screen or killing the app.
 */
export const useRestTimer = (): RestTimer => {
  const rest = useWorkoutStore(state => state.activeWorkout?.rest ?? null);
  const startActiveRest = useWorkoutStore(state => state.startActiveRest);
  const clearActiveRest = useWorkoutStore(state => state.clearActiveRest);
  const setActiveRestMinimized = useWorkoutStore(
    state => state.setActiveRestMinimized,
  );

  const now = useClockTick(rest !== null);
  // `now` can be one tick stale right after a rest starts; never show more
  // than the configured duration.
  const remainingSeconds = Math.min(
    computeRestRemainingSeconds(rest, now),
    rest?.totalSeconds || Number.POSITIVE_INFINITY,
  );

  useEffect(() => {
    if (rest && remainingSeconds <= 0) {
      clearActiveRest();
    }
  }, [clearActiveRest, remainingSeconds, rest]);

  const startRest = useCallback(
    (seconds: number) => startActiveRest(seconds),
    [startActiveRest],
  );
  const minimizeRest = useCallback(
    () => setActiveRestMinimized(true),
    [setActiveRestMinimized],
  );
  const expandRest = useCallback(
    () => setActiveRestMinimized(false),
    [setActiveRestMinimized],
  );

  return {
    remainingSeconds,
    isMinimized: rest?.minimized === true,
    startRest,
    skipRest: clearActiveRest,
    minimizeRest,
    expandRest,
  };
};
