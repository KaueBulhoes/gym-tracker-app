import { useEffect, useState } from 'react';
import { navigationRef } from '../navigation/navigationRef';
import { notificationService } from '../services/notificationService';
import { useWorkoutStore } from '../stores/workoutStore';

/**
 * Opens the ActiveWorkout screen when the user taps a rest notification (F3).
 * `enabled` should be true once the app stack is mounted.
 */
export const useRestNotificationNavigation = (enabled: boolean): void => {
  const activeWorkout = useWorkoutStore(state => state.activeWorkout);
  const [isPending, setIsPending] = useState(false);

  useEffect(
    () => notificationService.onRestNotificationPress(() => setIsPending(true)),
    [],
  );

  useEffect(() => {
    if (!isPending || !enabled || !navigationRef.isReady()) {
      return;
    }
    setIsPending(false);
    if (!activeWorkout) {
      return;
    }
    if (navigationRef.getCurrentRoute()?.name === 'ActiveWorkout') {
      return;
    }
    navigationRef.navigate('ActiveWorkout', {
      planId: activeWorkout.planId,
      dayName: activeWorkout.dayName,
    });
  }, [activeWorkout, enabled, isPending]);
};
