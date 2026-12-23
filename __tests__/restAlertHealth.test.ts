import {
  REST_ALERT_ISSUE_MESSAGES,
  resolveRestAlertIssue,
  shouldCheckRestAlertHealth,
  type RestAlertHealthInput,
} from '../src/utils/restAlertHealth';

const healthy: RestAlertHealthInput = {
  notificationsAllowed: true,
  channelBlocked: false,
  exactAlarm: 'enabled',
  batteryOptimized: false,
  batteryNoticeDismissed: false,
};

describe('resolveRestAlertIssue (B2)', () => {
  it('reports nothing when the alert can fire with the phone locked', () => {
    expect(resolveRestAlertIssue(healthy)).toBeNull();
    // Android < 12: exact alarms need no permission.
    expect(resolveRestAlertIssue({ ...healthy, exactAlarm: 'unsupported' })).toBeNull();
  });

  it('flags denied notifications first (nothing is scheduled at all)', () => {
    expect(
      resolveRestAlertIssue({
        notificationsAllowed: false,
        channelBlocked: true,
        exactAlarm: 'disabled',
        batteryOptimized: true,
        batteryNoticeDismissed: false,
      }),
    ).toBe('notifications');
  });

  it('then a blocked channel, then the exact alarm, then battery optimization', () => {
    expect(resolveRestAlertIssue({ ...healthy, channelBlocked: true, exactAlarm: 'disabled' })).toBe('channel');
    expect(resolveRestAlertIssue({ ...healthy, exactAlarm: 'disabled', batteryOptimized: true })).toBe('exactAlarm');
    expect(resolveRestAlertIssue({ ...healthy, batteryOptimized: true })).toBe('battery');
  });

  it('skips the battery notice for good once it was dismissed', () => {
    expect(
      resolveRestAlertIssue({ ...healthy, batteryOptimized: true, batteryNoticeDismissed: true }),
    ).toBeNull();
    // Other issues still show even after the battery notice was dismissed.
    expect(
      resolveRestAlertIssue({
        ...healthy,
        exactAlarm: 'disabled',
        batteryOptimized: true,
        batteryNoticeDismissed: true,
      }),
    ).toBe('exactAlarm');
  });

  it('has a PT-BR message for every issue', () => {
    expect(REST_ALERT_ISSUE_MESSAGES.notifications).toBe(
      'Para vibrar com a tela bloqueada, permita notificações.',
    );
    Object.values(REST_ALERT_ISSUE_MESSAGES).forEach(msg => expect(msg.length).toBeGreaterThan(0));
  });
});

describe('shouldCheckRestAlertHealth', () => {
  it('checks on a rest of a workout that was not settled yet', () => {
    expect(shouldCheckRestAlertHealth(true, 'w1', null)).toBe(true);
    expect(shouldCheckRestAlertHealth(true, 'w2', 'w1')).toBe(true);
  });

  it('skips when no rest is running, no workout, or already dismissed/healthy', () => {
    expect(shouldCheckRestAlertHealth(false, 'w1', null)).toBe(false);
    expect(shouldCheckRestAlertHealth(true, null, null)).toBe(false);
    expect(shouldCheckRestAlertHealth(true, 'w1', 'w1')).toBe(false);
  });
});
