import {
  accumulateRunningSegment,
  buildRest,
  computeElapsedSeconds,
  computeRestRemainingSeconds,
  normalizeStoredActiveWorkout,
} from '../src/utils/workoutTimer';

const T0 = Date.parse('2026-12-21T10:00:00.000Z');
const iso = (ms: number) => new Date(ms).toISOString();

describe('computeElapsedSeconds', () => {
  it('counts the running segment from resumedAt', () => {
    const workout = { accumulatedSeconds: 0, resumedAt: iso(T0) };
    expect(computeElapsedSeconds(workout, T0)).toBe(0);
    expect(computeElapsedSeconds(workout, T0 + 59_999)).toBe(59);
    // App in background for 1 minute: no ticks needed, time keeps advancing.
    expect(computeElapsedSeconds(workout, T0 + 60_000)).toBe(60);
  });

  it('does not advance while paused', () => {
    const workout = { accumulatedSeconds: 125, resumedAt: null };
    expect(computeElapsedSeconds(workout, T0)).toBe(125);
    expect(computeElapsedSeconds(workout, T0 + 60_000)).toBe(125);
  });

  it('sums several pause/resume cycles without losing fractions', () => {
    let workout = { accumulatedSeconds: 0, resumedAt: iso(T0) as string | null };
    let now = T0;

    // Three running segments of 10.4s each, separated by 30s pauses.
    for (let i = 0; i < 3; i++) {
      now += 10_400;
      workout = {
        accumulatedSeconds: accumulateRunningSegment(workout, now),
        resumedAt: null,
      };
      now += 30_000;
      expect(computeElapsedSeconds(workout, now)).toBe(
        Math.floor(10.4 * (i + 1)),
      );
      workout = { ...workout, resumedAt: iso(now) };
    }

    expect(computeElapsedSeconds(workout, now + 5_000)).toBe(36);
  });

  it('never goes negative if resumedAt is in the future', () => {
    const workout = { accumulatedSeconds: 5, resumedAt: iso(T0 + 10_000) };
    expect(computeElapsedSeconds(workout, T0)).toBe(5);
  });
});

describe('computeRestRemainingSeconds', () => {
  it('returns 0 without a rest', () => {
    expect(computeRestRemainingSeconds(null, T0)).toBe(0);
  });

  it('counts down from endsAt, rounding up', () => {
    const rest = buildRest(60, T0);
    expect(rest.totalSeconds).toBe(60);
    expect(rest.minimized).toBe(false);
    expect(computeRestRemainingSeconds(rest, T0)).toBe(60);
    expect(computeRestRemainingSeconds(rest, T0 + 500)).toBe(60);
    // 30s in another app: remaining reflects the real clock.
    expect(computeRestRemainingSeconds(rest, T0 + 30_000)).toBe(30);
    expect(computeRestRemainingSeconds(rest, T0 + 59_001)).toBe(1);
  });

  it('returns 0 once the rest is over', () => {
    const rest = buildRest(60, T0);
    expect(computeRestRemainingSeconds(rest, T0 + 60_000)).toBe(0);
    expect(computeRestRemainingSeconds(rest, T0 + 600_000)).toBe(0);
  });
});

describe('normalizeStoredActiveWorkout', () => {
  const legacyBase = {
    planId: 'plan-1',
    dayName: 'Push',
    startedAt: iso(T0 - 600_000),
    completedSets: { ex1: [0, 1] },
    exerciseWeights: {},
  };

  it('migrates a running legacy workout (elapsedSeconds)', () => {
    const result = normalizeStoredActiveWorkout(
      { ...legacyBase, elapsedSeconds: 300, isPaused: false },
      T0,
    );
    expect(result).not.toBeNull();
    expect(result).not.toHaveProperty('elapsedSeconds');
    expect(result?.accumulatedSeconds).toBe(300);
    expect(result?.resumedAt).toBe(iso(T0));
    expect(result?.rest).toBeNull();
    expect(result?.completedSets).toEqual({ ex1: [0, 1] });
    expect(computeElapsedSeconds(result!, T0 + 10_000)).toBe(310);
  });

  it('migrates a paused legacy workout', () => {
    const result = normalizeStoredActiveWorkout(
      { ...legacyBase, elapsedSeconds: 300, isPaused: true },
      T0,
    );
    expect(result?.accumulatedSeconds).toBe(300);
    expect(result?.resumedAt).toBeNull();
  });

  it('keeps the new format and counts time while the app was closed', () => {
    const result = normalizeStoredActiveWorkout(
      {
        ...legacyBase,
        accumulatedSeconds: 100,
        resumedAt: iso(T0 - 50_000),
        isPaused: false,
        rest: null,
      },
      T0,
    );
    expect(computeElapsedSeconds(result!, T0)).toBe(150);
  });

  it('drops an expired rest and keeps an ongoing one', () => {
    const expired = normalizeStoredActiveWorkout(
      { ...legacyBase, accumulatedSeconds: 0, resumedAt: null, isPaused: true, rest: buildRest(30, T0 - 60_000) },
      T0,
    );
    expect(expired?.rest).toBeNull();

    const ongoing = normalizeStoredActiveWorkout(
      { ...legacyBase, accumulatedSeconds: 0, resumedAt: null, isPaused: true, rest: buildRest(90, T0 - 60_000) },
      T0,
    );
    expect(computeRestRemainingSeconds(ongoing!.rest, T0)).toBe(30);
  });

  it('keeps the minimized flag of an ongoing rest (F2)', () => {
    const base = { ...legacyBase, accumulatedSeconds: 0, resumedAt: null, isPaused: true };
    const minimized = normalizeStoredActiveWorkout(
      { ...base, rest: { ...buildRest(90, T0), minimized: true } },
      T0,
    );
    expect(minimized?.rest?.minimized).toBe(true);

    // Rests persisted before F2 have no `minimized` field: modal shows again.
    const legacyRest = normalizeStoredActiveWorkout(
      { ...base, rest: { endsAt: iso(T0 + 30_000), totalSeconds: 60 } },
      T0,
    );
    expect(legacyRest?.rest).toEqual({
      endsAt: iso(T0 + 30_000),
      totalSeconds: 60,
      minimized: false,
    });
  });

  it('preserves unknown fields added by other features', () => {
    const result = normalizeStoredActiveWorkout(
      { ...legacyBase, elapsedSeconds: 1, isPaused: true, extraField: 'kept' },
      T0,
    );
    expect(result).toHaveProperty('extraField', 'kept');
  });

  it('returns null for invalid payloads', () => {
    expect(normalizeStoredActiveWorkout(null, T0)).toBeNull();
    expect(normalizeStoredActiveWorkout('x', T0)).toBeNull();
    expect(normalizeStoredActiveWorkout({ dayName: 'Push' }, T0)).toBeNull();
  });
});
