import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Per-device flag: the battery-optimization notice of the rest alert (B2) was
 * dismissed with "X". Stays until the app is reinstalled. Every access is
 * best-effort: storage failures never break the rest flow.
 */
export const BATTERY_NOTICE_DISMISSED_KEY = '@gymtracker:rest-battery-notice-dismissed';

export const isBatteryNoticeDismissed = async (): Promise<boolean> => {
  try {
    return (await AsyncStorage.getItem(BATTERY_NOTICE_DISMISSED_KEY)) === '1';
  } catch {
    return false;
  }
};

export const dismissBatteryNotice = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(BATTERY_NOTICE_DISMISSED_KEY, '1');
  } catch {
    // Worst case the notice shows again on a later workout.
  }
};
