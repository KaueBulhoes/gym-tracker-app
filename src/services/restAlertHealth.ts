import notifee from '@notifee/react-native';
import { Platform } from 'react-native';
import {
  resolveRestAlertIssue,
  type RestAlertIssue,
} from '../utils/restAlertHealth';
import {
  ensureChannels,
  ensurePermission,
  REST_END_CHANNEL,
  toExactAlarmSetting,
} from './notificationSetup';
import { isBatteryNoticeDismissed } from './restAlertNoticeStorage';

/**
 * Reads the device state that decides if the rest alert can vibrate with the
 * phone locked (B2) and returns the most blocking issue, or null. Never
 * throws: on native errors it reports no issue (the notice is a hint only).
 */
export const checkRestAlertHealth = async (): Promise<RestAlertIssue | null> => {
  try {
    // Waits for the permission dialog of the first rest, if it is open.
    const notificationsAllowed = await ensurePermission();
    if (Platform.OS !== 'android') {
      return notificationsAllowed ? null : 'notifications';
    }
    await ensureChannels();
    const [settings, channelBlocked, batteryOptimized, batteryNoticeDismissed] =
      await Promise.all([
        notifee.getNotificationSettings(),
        notifee.isChannelBlocked(REST_END_CHANNEL),
        notifee.isBatteryOptimizationEnabled(),
        isBatteryNoticeDismissed(),
      ]);
    return resolveRestAlertIssue({
      notificationsAllowed,
      channelBlocked,
      exactAlarm: toExactAlarmSetting(settings.android.alarm),
      batteryOptimized,
      batteryNoticeDismissed,
    });
  } catch {
    return null;
  }
};

/** Opens the settings screen that fixes `issue`. Best effort. */
export const openRestAlertSettings = async (issue: RestAlertIssue): Promise<void> => {
  try {
    if (issue === 'notifications') {
      await notifee.openNotificationSettings();
    } else if (issue === 'channel') {
      await notifee.openNotificationSettings(REST_END_CHANNEL);
    } else if (issue === 'exactAlarm') {
      await notifee.openAlarmPermissionSettings();
    } else {
      await notifee.openBatteryOptimizationSettings();
    }
  } catch {
    // Nothing else to do: the notice stays informative.
  }
};
