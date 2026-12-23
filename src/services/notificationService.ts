import notifee, { AndroidCategory, AndroidImportance, TriggerType } from '@notifee/react-native';
import { Platform } from 'react-native';
import { createLatestOnlyQueue, type IsCurrent } from '../utils/latestOnlyQueue';
import { shouldScheduleRestEnd } from '../utils/restAlert';
import {
  CHANNEL_VIBRATION_PATTERN,
  ensureChannels,
  ensurePermission,
  pickAlarmType,
  REST_COUNTDOWN_CHANNEL,
  REST_END_CHANNEL,
} from './notificationSetup';
import {
  onRestNotificationPress,
  registerBackgroundHandler,
  REST_COUNTDOWN_ID,
  REST_END_ID,
} from './restNotificationPress';

/**
 * Local notifications for the rest timer (F3), wrapping @notifee/react-native.
 *
 * Notifications are best-effort: every call swallows native errors (missing
 * permission, unsupported device) so the workout flow never breaks. Without
 * permission the app keeps the foreground vibration only.
 */

type RestSchedule = { endsAtMs: number };

// Every schedule/cancel goes through this queue: an older schedule waiting on
// the permission dialog or createChannels can never land after a newer
// cancel/schedule and leave an orphan notification.
const queue = createLatestOnlyQueue();

const scheduleRestEnd = async (
  { endsAtMs }: RestSchedule,
  isCurrent: IsCurrent,
): Promise<void> => {
  await ensureChannels();
  const alarmType = await pickAlarmType();
  if (!isCurrent()) {
    return;
  }
  await notifee.createTriggerNotification(
    {
      id: REST_END_ID,
      title: 'Descanso finalizado!',
      body: 'Bora pra próxima série 💪',
      android: {
        channelId: REST_END_CHANNEL,
        vibrationPattern: CHANNEL_VIBRATION_PATTERN,
        // B2: treated as an alarm (allowed by DND "alarms") and wakes the
        // screen when it fires with the phone locked. Channel unchanged.
        category: AndroidCategory.ALARM,
        importance: AndroidImportance.HIGH,
        lightUpScreen: true,
        loopSound: false,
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

const ignoreError = (): void => undefined;

const cancelAll = async (): Promise<void> => {
  await Promise.all([
    notifee.cancelNotification(REST_END_ID),
    notifee.cancelNotification(REST_COUNTDOWN_ID),
  ]);
};

export const notificationService = {
  /** Schedules the "rest finished" alert and shows the live countdown. */
  scheduleRestNotifications: (rest: RestSchedule): Promise<void> =>
    queue
      .run(async isCurrent => {
        await cancelAll();
        if (!isCurrent() || !shouldScheduleRestEnd(rest.endsAtMs, Date.now())) {
          return;
        }
        if (!(await ensurePermission()) || !isCurrent()) {
          return;
        }
        await Promise.all([
          scheduleRestEnd(rest, isCurrent),
          isCurrent() ? showCountdown(rest) : Promise.resolve(),
        ]);
      })
      // Best-effort: foreground vibration still covers the app being open.
      .catch(ignoreError),

  /** Cancels both the scheduled alert and the countdown (skip/finish/reset). */
  cancelRestNotifications: (): Promise<void> =>
    queue.run(cancelAll).catch(ignoreError),

  /** Cancels only the pending alert: the app is open and will vibrate itself. */
  cancelRestEndAlert: (): Promise<void> =>
    queue
      .run(() => notifee.cancelTriggerNotification(REST_END_ID))
      // Worst case the device vibrates twice.
      .catch(ignoreError),

  /** Must be called once in index.js, before the app is registered. */
  registerBackgroundHandler,

  /** Subscribes to presses on rest notifications. */
  onRestNotificationPress,
};
