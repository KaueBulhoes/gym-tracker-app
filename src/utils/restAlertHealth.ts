import type { ExactAlarmSetting } from './restAlert';

/**
 * Health of the "rest finished" alert with the phone locked (B2).
 * Pure: the service gathers the device state, this decides what to tell.
 */
export type RestAlertHealthInput = {
  /** POST_NOTIFICATIONS (Android 13+) / iOS alerts granted. */
  notificationsAllowed: boolean;
  /** The user turned off the "Descanso" channel in Android settings. */
  channelBlocked: boolean;
  exactAlarm: ExactAlarmSetting;
  /** App is subject to battery optimization (Android). */
  batteryOptimized: boolean;
  /**
   * The user closed the battery notice with "X" once. Battery optimization is
   * on by default on most phones, so this one is not nagged again (stored
   * until the app is reinstalled).
   */
  batteryNoticeDismissed: boolean;
};

export type RestAlertIssue = 'notifications' | 'channel' | 'exactAlarm' | 'battery';

/** Most blocking problem first; null when the alert should fire on time. */
export const resolveRestAlertIssue = (health: RestAlertHealthInput): RestAlertIssue | null => {
  if (!health.notificationsAllowed) {
    return 'notifications';
  }
  if (health.channelBlocked) {
    return 'channel';
  }
  if (health.exactAlarm === 'disabled') {
    return 'exactAlarm';
  }
  if (health.batteryOptimized && !health.batteryNoticeDismissed) {
    return 'battery';
  }
  return null;
};

export const REST_ALERT_ISSUE_MESSAGES: Record<RestAlertIssue, string> = {
  notifications: 'Para vibrar com a tela bloqueada, permita notificações.',
  channel: 'O aviso de fim do descanso está desativado nas configurações.',
  exactAlarm: 'Para vibrar na hora certa com a tela bloqueada, permita "Alarmes e lembretes".',
  battery: 'Para vibrar com a tela bloqueada, deixe o uso de bateria do app "Sem restrições".',
};

/**
 * Whether the notice should be shown for this workout: once per workout
 * (`workoutKey`), only while a rest is running and not dismissed yet.
 */
export const shouldCheckRestAlertHealth = (
  isRestActive: boolean,
  workoutKey: string | null,
  settledWorkoutKey: string | null,
): boolean => isRestActive && workoutKey !== null && workoutKey !== settledWorkoutKey;
