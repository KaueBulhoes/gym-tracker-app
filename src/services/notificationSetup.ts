import notifee, {
  AlarmType,
  AndroidImportance,
  AndroidNotificationSetting,
  AuthorizationStatus,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import { resolveAlarmMode, type ExactAlarmSetting } from '../utils/restAlert';
import { promptExactAlarmPermissionOnce } from './exactAlarmPrompt';

/**
 * Channels, permission and alarm type for the rest notifications (F3).
 * Split from `notificationService.ts` to keep files small.
 */

// Android channels are immutable once created: bump the suffix to change them.
export const REST_END_CHANNEL = 'rest-end-v1';
export const REST_COUNTDOWN_CHANNEL = 'rest-countdown-v1';
// notifee requires an even-length pattern with positive values only.
export const CHANNEL_VIBRATION_PATTERN = [1, 400, 200, 400];

let hasRequestedPermission = false;
let channelsReady: Promise<void> | null = null;

export const ensureChannels = (): Promise<void> => {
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
export const ensurePermission = async (): Promise<boolean> => {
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

const toExactAlarmSetting = (
  setting: AndroidNotificationSetting,
): ExactAlarmSetting => {
  if (setting === AndroidNotificationSetting.ENABLED) {
    return 'enabled';
  }
  return setting === AndroidNotificationSetting.DISABLED ? 'disabled' : 'unsupported';
};

export const pickAlarmType = async (): Promise<AlarmType> => {
  const settings = await notifee.getNotificationSettings();
  // Exact alarms need SCHEDULE_EXACT_ALARM (denied by default on Android 14+);
  // without it, fall back to an inexact alarm that still fires in Doze.
  const mode = resolveAlarmMode(toExactAlarmSetting(settings.android.alarm));
  if (Platform.OS === 'android' && mode.shouldPromptExactAlarm) {
    promptExactAlarmPermissionOnce();
  }
  return mode.exact
    ? AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE
    : AlarmType.SET_AND_ALLOW_WHILE_IDLE;
};
