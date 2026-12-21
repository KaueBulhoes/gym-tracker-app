import notifee, { EventType, type Event } from '@notifee/react-native';

/**
 * Press handling for the rest notifications (F3). Split from
 * `notificationService.ts`, which re-exports these functions.
 */

export const REST_END_ID = 'rest-end';
export const REST_COUNTDOWN_ID = 'rest-countdown';
const REST_NOTIFICATION_IDS = new Set([REST_END_ID, REST_COUNTDOWN_ID]);

type PressListener = () => void;

let pendingPress = false;
const pressListeners = new Set<PressListener>();

const isRestNotification = (id: string | undefined): boolean =>
  id !== undefined && REST_NOTIFICATION_IDS.has(id);

const handleEvent = ({ type, detail }: Event): void => {
  if (type !== EventType.PRESS || !isRestNotification(detail.notification?.id)) {
    return;
  }
  if (pressListeners.size === 0) {
    // Pressed before the app stack mounted: deliver on subscription.
    pendingPress = true;
    return;
  }
  pressListeners.forEach(listener => listener());
};

/** Must be called once in index.js, before the app is registered. */
export const registerBackgroundHandler = (): void => {
  notifee.onBackgroundEvent(async event => handleEvent(event));
};

/** Subscribes to presses on rest notifications (foreground, background or cold start). */
export const onRestNotificationPress = (
  listener: PressListener,
): (() => void) => {
  pressListeners.add(listener);
  const unsubscribeForeground = notifee.onForegroundEvent(handleEvent);

  if (pendingPress) {
    pendingPress = false;
    listener();
  }
  notifee
    .getInitialNotification()
    .then(initial => {
      if (isRestNotification(initial?.notification.id)) {
        listener();
      }
    })
    .catch(() => undefined);

  return () => {
    pressListeners.delete(listener);
    unsubscribeForeground();
  };
};
