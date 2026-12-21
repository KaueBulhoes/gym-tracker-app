import notifee, {
  AlarmType,
  AndroidImportance,
  AndroidNotificationSetting,
  AuthorizationStatus,
  EventType,
  TriggerType,
  type Event,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import { shouldScheduleRestEnd } from '../utils/restAlert';

/**
 * Local notifications for the rest timer (F3), wrapping @notifee/react-native.
 *
 * Notifications are best-effort: every call swallows native errors (missing
 * permission, unsupported device) so the workout flow never breaks. Without
 * permission the app keeps the foreground vibration only.
 */

const REST_END_ID = 'rest-end';
const REST_COUNTDOWN_ID = 'rest-countdown';
// Android channels are immutable once created: bump the suffix to change them.
const REST_END_CHANNEL = 'rest-end-v1';
const REST_COUNTDOWN_CHANNEL = 'rest-countdown-v1';
// notifee requires an even-length pattern with positive values only.
const CHANNEL_VIBRATION_PATTERN = [1, 400, 200, 400];
const REST_NOTIFICATION_IDS = new Set([REST_END_ID, REST_COUNTDOWN_ID]);

type RestSchedule = { endsAtMs: number };
type PressListener = () => void;

let hasRequestedPermission = false;
let channelsReady: Promise<void> | null = null;
let pendingPress = false;
const pressListeners = new Set<PressListener>();

const ignore = (): void => undefined;

const ensureChannels = (): Promise<void> => {
  if (Platform.OS !== 'android') {
    return Promise.resolve();
  }
  if (channelsReady) {
    return channelsReady;
  }
  channelsReady = notifee
    .createChannels([
      {
        id: REST_END_CHANNEL,
        name: 'Descanso',
        description: 'Aviso de fim do descanso entre séries',
        importance: AndroidImportance.HIGH,
        vibration: true,
        vibrationPattern: CHANNEL_VIBRATION_PATTERN,
        sound: 'default',
      },
      {
        id: REST_COUNTDOWN_CHANNEL,
        name: 'Descanso em andamento',
        description: 'Contagem regressiva do descanso atual',
        importance: AndroidImportance.LOW,
        vibration: false,
      },
    ])
    .catch(error => {
      channelsReady = null;
      throw error;
    });
  return channelsReady;
};

/** Asks for POST_NOTIFICATIONS (Android 13+) / iOS alerts once per app run. */
const ensurePermission = async (): Promise<boolean> => {
  const current = await notifee.getNotificationSettings();
  if (current.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
    return true;
  }
  if (hasRequestedPermission) {
    return false;
  }
  hasRequestedPermission = true;
  const requested = await notifee.requestPermission();
  return requested.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
};

const pickAlarmType = async (): Promise<AlarmType> => {
  const settings = await notifee.getNotificationSettings();
  // Exact alarms need SCHEDULE_EXACT_ALARM (denied by default on Android 14+);
  // fall back to an inexact alarm that still fires in Doze.
  return settings.android.alarm === AndroidNotificationSetting.ENABLED
    ? AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE
    : AlarmType.SET_AND_ALLOW_WHILE_IDLE;
};

const scheduleRestEnd = async ({ endsAtMs }: RestSchedule): Promise<void> => {
  await ensureChannels();
  const alarmType = await pickAlarmType();
  await notifee.createTriggerNotification(
    {
      id: REST_END_ID,
      title: 'Descanso finalizado!',
      body: 'Bora pra próxima série 💪',
      android: {
        channelId: REST_END_CHANNEL,
        vibrationPattern: CHANNEL_VIBRATION_PATTERN,
        pressAction: { id: 'default' },
        autoCancel: true,
      },
      ios: { sound: 'default' },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: endsAtMs,
      alarmManager: { type: alarmType },
    },
  );
};

const showCountdown = async ({ endsAtMs }: RestSchedule): Promise<void> => {
  // Live countdown is an Android-only feature (chronometer).
  if (Platform.OS !== 'android') {
    return;
  }
  await notifee.displayNotification({
    id: REST_COUNTDOWN_ID,
    title: 'Descanso em andamento',
    body: 'Toque para voltar ao treino',
    android: {
      channelId: REST_COUNTDOWN_CHANNEL,
      ongoing: true,
      autoCancel: false,
      onlyAlertOnce: true,
      showChronometer: true,
      chronometerDirection: 'down',
      timestamp: endsAtMs,
      // Removed by the system when the rest ends, even if JS is suspended.
      timeoutAfter: Math.max(1, endsAtMs - Date.now()),
      pressAction: { id: 'default' },
    },
  });
};

const cancelAll = async (): Promise<void> => {
  await Promise.all([
    notifee.cancelNotification(REST_END_ID),
    notifee.cancelNotification(REST_COUNTDOWN_ID),
  ]);
};

const handleEvent = ({ type, detail }: Event): void => {
  const id = detail.notification?.id;
  if (type !== EventType.PRESS || !id || !REST_NOTIFICATION_IDS.has(id)) {
    return;
  }
  if (pressListeners.size === 0) {
    pendingPress = true;
    return;
  }
  pressListeners.forEach(listener => listener());
};

export const notificationService = {
  /** Schedules the "rest finished" alert and shows the live countdown. */
  scheduleRestNotifications: async (rest: RestSchedule): Promise<void> => {
    try {
      await cancelAll();
      if (!shouldScheduleRestEnd(rest.endsAtMs, Date.now())) {
        return;
      }
      if (!(await ensurePermission())) {
        return;
      }
      await Promise.all([scheduleRestEnd(rest), showCountdown(rest)]);
    } catch {
      // Best-effort: foreground vibration still covers the app being open.
    }
  },

  /** Cancels both the scheduled alert and the countdown (skip/finish/reset). */
  cancelRestNotifications: async (): Promise<void> => {
    try {
      await cancelAll();
    } catch {
      // Nothing to clean up if the native module is unavailable.
    }
  },

  /** Cancels only the pending alert: the app is open and will vibrate itself. */
  cancelRestEndAlert: async (): Promise<void> => {
    try {
      await notifee.cancelTriggerNotification(REST_END_ID);
    } catch {
      // Ignore: worst case the device vibrates twice.
    }
  },

  /** Must be called once in index.js, before the app is registered. */
  registerBackgroundHandler: (): void => {
    notifee.onBackgroundEvent(async event => handleEvent(event));
  },

  /** Subscribes to presses on rest notifications (foreground, background or cold start). */
  onRestNotificationPress: (listener: PressListener): (() => void) => {
    pressListeners.add(listener);
    const unsubscribeForeground = notifee.onForegroundEvent(handleEvent);

    if (pendingPress) {
      pendingPress = false;
      listener();
    }
    notifee
      .getInitialNotification()
      .then(initial => {
        const id = initial?.notification.id;
        if (id && REST_NOTIFICATION_IDS.has(id)) {
          listener();
        }
      })
      .catch(ignore);

    return () => {
      pressListeners.delete(listener);
      unsubscribeForeground();
    };
  },
};
