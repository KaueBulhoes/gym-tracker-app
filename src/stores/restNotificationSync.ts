import { notificationService } from '../services/notificationService';
import { getRestNotificationChange } from '../utils/restAlert';
import { useWorkoutStore } from './workoutStore';

/**
 * Keeps the rest notifications (F3) in sync with `activeWorkout.rest`.
 *
 * Watching the store, instead of calling the service from each action, covers
 * every path at once: new rest, skip, rest ended, finish, cancel/"Zerar",
 * starting another day, logout (reset) and hydration after a restart.
 * Returns the unsubscribe function.
 */
export const startRestNotificationSync = (): (() => void) =>
  useWorkoutStore.subscribe((state, prevState) => {
    const next = state.activeWorkout?.rest ?? null;
    const prev = prevState.activeWorkout?.rest ?? null;
    const change = getRestNotificationChange(prev, next);

    if (change === 'schedule' && next) {
      const endsAtMs = new Date(next.endsAt).getTime();
      if (!Number.isNaN(endsAtMs)) {
        notificationService.scheduleRestNotifications({ endsAtMs });
      }
    } else if (change === 'cancel') {
      notificationService.cancelRestNotifications();
    }
  });
