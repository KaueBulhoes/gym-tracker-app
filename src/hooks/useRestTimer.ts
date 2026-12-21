import { useCallback, useEffect } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import { computeRestRemainingSeconds } from '../utils/workoutTimer';
import { useClockTick } from './useClockTick';

interface RestTimer {
  remainingSeconds: number;
  startRest: (seconds: number) => void;
  skipRest: () => void;
}

/**
 * Rest countdown stored in the active workout (`rest.endsAt`), so it keeps
 * counting in background and survives leaving the screen or killing the app.
 */
export const useRestTimer = (): RestTimer => {
  const rest = useWorkoutStore(state => state.activeWorkout?.rest ?? null);
  const startActiveRest = useWorkoutStore(state => state.startActiveRest);
  const clearActiveRest = useWorkoutStore(state => state.clearActiveRest);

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

  return { remainingSeconds, startRest, skipRest: clearActiveRest };
};
