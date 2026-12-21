import type { ActiveRest } from '../types/workout';

/** Foreground vibration when a rest ends (F3): wait, buzz, pause, buzz. */
export const REST_END_VIBRATION_PATTERN = [0, 400, 200, 400];

/**
 * How long before the end the app (in foreground) cancels the scheduled
 * notification, so the device does not vibrate twice. Larger than the 1s
 * clock tick so at least one tick always lands inside this window.
 */
export const REST_PREEMPT_MS = 1500;

/** A rest that ended longer ago than this was already alerted elsewhere. */
export const REST_LATE_TOLERANCE_MS = 3000;

export type RestAlertStep =
  /** Still counting down. */
  | 'running'
  /** About to end: cancel the scheduled notification, the app will vibrate. */
  | 'preempt'
  /** Just ended while the app was watching: vibrate in foreground. */
  | 'finishedNow'
  /** Ended a while ago (app was in background): the notification already alerted. */
  | 'finishedLate';

export const getRestAlertStep = (endsAtMs: number, now: number): RestAlertStep => {
  const remainingMs = endsAtMs - now;
  if (remainingMs > REST_PREEMPT_MS) {
    return 'running';
  }
  if (remainingMs > 0) {
    return 'preempt';
  }
  return -remainingMs <= REST_LATE_TOLERANCE_MS ? 'finishedNow' : 'finishedLate';
};

export type RestNotificationChange = 'schedule' | 'cancel' | 'none';

/**
 * Decides what to do with the rest notifications when the stored rest
 * changes. Only a new `endsAt` reschedules; toggling `minimized` is ignored.
 */
export const getRestNotificationChange = (
  prev: Pick<ActiveRest, 'endsAt'> | null | undefined,
  next: Pick<ActiveRest, 'endsAt'> | null | undefined,
): RestNotificationChange => {
  const prevEndsAt = prev?.endsAt ?? null;
  const nextEndsAt = next?.endsAt ?? null;
  if (prevEndsAt === nextEndsAt) {
    return 'none';
  }
  return nextEndsAt ? 'schedule' : 'cancel';
};

/**
 * Whether a rest is long enough to be worth a scheduled notification. Rests
 * ending within the preempt window would be cancelled right away anyway.
 */
export const shouldScheduleRestEnd = (endsAtMs: number, now: number): boolean =>
  endsAtMs - now > REST_PREEMPT_MS;
