import {
  getRestAlertStep,
  getRestNotificationChange,
  REST_LATE_TOLERANCE_MS,
  REST_PREEMPT_MS,
  resolveAlarmMode,
  shouldScheduleRestEnd,
  shouldVibrateOnRestEnd,
} from '../src/utils/restAlert';

const END = Date.parse('2026-12-21T10:01:00.000Z');

describe('getRestAlertStep', () => {
  it('is running while far from the end', () => {
    expect(getRestAlertStep(END, END - 30_000)).toBe('running');
    expect(getRestAlertStep(END, END - REST_PREEMPT_MS - 1)).toBe('running');
  });

  it('preempts the scheduled notification right before the end', () => {
    expect(getRestAlertStep(END, END - REST_PREEMPT_MS)).toBe('preempt');
    expect(getRestAlertStep(END, END - 1)).toBe('preempt');
  });

  it('a 1s clock tick always lands inside the preempt window', () => {
    expect(REST_PREEMPT_MS).toBeGreaterThan(1000);
  });

  it('vibrates when the end was just observed', () => {
    expect(getRestAlertStep(END, END)).toBe('finishedNow');
    expect(getRestAlertStep(END, END + REST_LATE_TOLERANCE_MS)).toBe('finishedNow');
  });

  it('stays silent when the rest ended while the app was in background', () => {
    expect(getRestAlertStep(END, END + REST_LATE_TOLERANCE_MS + 1)).toBe('finishedLate');
    expect(getRestAlertStep(END, END + 5 * 60_000)).toBe('finishedLate');
  });
});

describe('getRestNotificationChange', () => {
  const restA = { endsAt: '2026-12-21T10:01:00.000Z' };
  const restB = { endsAt: '2026-12-21T10:03:00.000Z' };

  it('schedules when a rest starts', () => {
    expect(getRestNotificationChange(null, restA)).toBe('schedule');
  });

  it('reschedules when another rest replaces the current one', () => {
    expect(getRestNotificationChange(restA, restB)).toBe('schedule');
  });

  it('cancels when the rest is skipped, ends or the workout is cleared', () => {
    expect(getRestNotificationChange(restA, null)).toBe('cancel');
    expect(getRestNotificationChange(restA, undefined)).toBe('cancel');
  });

  it('ignores changes that keep the same rest (e.g. minimize)', () => {
    expect(getRestNotificationChange(restA, { ...restA })).toBe('none');
    expect(getRestNotificationChange(null, null)).toBe('none');
  });
});

describe('shouldScheduleRestEnd', () => {
  it('skips rests that are about to end', () => {
    expect(shouldScheduleRestEnd(END, END - 60_000)).toBe(true);
    expect(shouldScheduleRestEnd(END, END - 1000)).toBe(false);
    expect(shouldScheduleRestEnd(END, END + 1000)).toBe(false);
  });
});

describe('resolveAlarmMode', () => {
  it('uses an exact alarm when allowed', () => {
    expect(resolveAlarmMode('enabled')).toEqual({ exact: true, shouldPromptExactAlarm: false });
  });

  it('uses an exact alarm on Android < 12 (no permission needed)', () => {
    expect(resolveAlarmMode('unsupported')).toEqual({ exact: true, shouldPromptExactAlarm: false });
  });

  it('falls back to inexact and asks to explain the permission when denied', () => {
    expect(resolveAlarmMode('disabled')).toEqual({ exact: false, shouldPromptExactAlarm: true });
  });
});

describe('shouldVibrateOnRestEnd', () => {
  it('vibrates only when the app cancelled the notification for this rest', () => {
    expect(shouldVibrateOnRestEnd('finishedNow', true, true)).toBe(true);
    expect(shouldVibrateOnRestEnd('finishedNow', true, false)).toBe(false);
  });

  it('never vibrates in background or for late endings', () => {
    expect(shouldVibrateOnRestEnd('finishedNow', false, true)).toBe(false);
    expect(shouldVibrateOnRestEnd('finishedLate', true, true)).toBe(false);
  });
});
