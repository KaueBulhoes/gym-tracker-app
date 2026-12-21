import { useCallback, useEffect, useRef } from 'react';
import { AppState, Vibration } from 'react-native';
import { notificationService } from '../services/notificationService';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  getRestAlertStep,
  REST_END_VIBRATION_PATTERN,
  shouldVibrateOnRestEnd,
} from '../utils/restAlert';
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

  // endsAt of the rest whose scheduled notification was already cancelled.
  const preemptedEndsAt = useRef<string | null>(null);

  useEffect(() => {
    if (!rest) {
      return;
    }
    const step = getRestAlertStep(new Date(rest.endsAt).getTime(), now);
    const isForeground = AppState.currentState === 'active';

    // App open near the end: drop the scheduled notification so the device
    // vibrates only once, from here (F3).
    if (step === 'preempt' && isForeground && preemptedEndsAt.current !== rest.endsAt) {
      preemptedEndsAt.current = rest.endsAt;
      notificationService.cancelRestEndAlert();
    }

    if (remainingSeconds <= 0) {
      const wasPreempted = preemptedEndsAt.current === rest.endsAt;
      if (shouldVibrateOnRestEnd(step, isForeground, wasPreempted)) {
        Vibration.vibrate(REST_END_VIBRATION_PATTERN);
      }
      clearActiveRest();
    }
  }, [clearActiveRest, now, remainingSeconds, rest]);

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
