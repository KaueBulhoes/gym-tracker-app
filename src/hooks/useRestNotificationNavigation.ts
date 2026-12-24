import { useEffect, useState } from 'react';
import { navigationRef, onNavigationReady } from '../navigation/navigationRef';
import { notificationService } from '../services/notificationService';
import { useWorkoutStore } from '../stores/workoutStore';

/**
 * Opens the ActiveWorkout screen when the user taps a rest notification (F3).
 * `enabled` should be true once the app stack is mounted. A press is only
 * consumed after the active workout was hydrated and the navigation container
 * is ready, so a cold start from the notification does not end on Home.
 */
export const useRestNotificationNavigation = (enabled: boolean): void => {
  const activeWorkout = useWorkoutStore(state => state.activeWorkout);
  const isHydrated = useWorkoutStore(state => state.isActiveWorkoutHydrated);
  const [isPending, setIsPending] = useState(false);
  const [isNavReady, setIsNavReady] = useState(() => navigationRef.isReady());

  useEffect(
    () => notificationService.onRestNotificationPress(() => setIsPending(true)),
    [],
  );

  useEffect(() => {
    if (navigationRef.isReady()) {
      setIsNavReady(true);
    }
    return onNavigationReady(() => setIsNavReady(true));
  }, []);

  useEffect(() => {
    if (!isPending || !enabled || !isHydrated || !isNavReady) {
      return;
    }
    setIsPending(false);
    if (!activeWorkout) {
      return;
    }
    if (navigationRef.getCurrentRoute()?.name === 'ActiveWorkout') {
      return;
    }
    // pop: go back to an ActiveWorkout already in the stack (e.g. under the
    // feedback screen) instead of pushing a second one.
    navigationRef.navigate(
      'ActiveWorkout',
      { planId: activeWorkout.planId, dayName: activeWorkout.dayName },
      { pop: true },
    );
  }, [activeWorkout, enabled, isHydrated, isNavReady, isPending]);
};
