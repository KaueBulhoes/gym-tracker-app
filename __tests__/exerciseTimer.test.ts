import {
  buildSessionExerciseDurations,
  clearDuration,
  getRecordedDuration,
  recordDuration,
} from '../src/utils/exerciseDurations';
import {
  computeExerciseSeconds,
  createExerciseTimer,
  formatExerciseTime,
  mapExerciseTimers,
  pauseExerciseTimer,
  readExerciseTimers,
  shouldKeepTimerOnClose,
  withoutTimer,
  resumeExerciseTimer,
  reopenExerciseTiming,
} from '../src/utils/exerciseTimer';

const T0 = Date.parse('2026-12-21T10:00:00.000Z');
const sec = (s: number) => T0 + s * 1000;

describe('exerciseTimer', () => {
  it('starts at zero and counts by timestamp while running', () => {
    const timer = createExerciseTimer('g1', false, T0);
    expect(timer).toEqual({
      groupId: 'g1',
      accumulatedSeconds: 0,
      resumedAt: '2026-12-21T10:00:00.000Z',
    });
    expect(computeExerciseSeconds(timer, T0)).toBe(0);
    expect(computeExerciseSeconds(timer, sec(65.9))).toBe(65);
  });

  it('counts time spent in background (no ticks needed)', () => {
    const timer = createExerciseTimer('g1', false, T0);
    expect(computeExerciseSeconds(timer, sec(60))).toBe(60);
  });

  it('starts frozen when the workout is paused', () => {
    const timer = createExerciseTimer('g1', true, T0);
    expect(timer.resumedAt).toBeNull();
    expect(computeExerciseSeconds(timer, sec(120))).toBe(0);
  });

  it('pause freezes and resume continues from the accumulated value', () => {
    let timer = createExerciseTimer('g1', false, T0);
    timer = pauseExerciseTimer(timer, sec(30));
    expect(timer.resumedAt).toBeNull();
    expect(computeExerciseSeconds(timer, sec(300))).toBe(30);

    timer = resumeExerciseTimer(timer, sec(300));
    expect(computeExerciseSeconds(timer, sec(310))).toBe(40);

    timer = pauseExerciseTimer(timer, sec(320));
    timer = resumeExerciseTimer(timer, sec(400));
    expect(computeExerciseSeconds(timer, sec(405))).toBe(55);
  });

  it('pause and resume are idempotent', () => {
    const running = createExerciseTimer('g1', false, T0);
    expect(resumeExerciseTimer(running, sec(10))).toBe(running);

    const paused = pauseExerciseTimer(running, sec(10));
    expect(pauseExerciseTimer(paused, sec(50))).toBe(paused);
  });

  it('never returns negative values (clock skew)', () => {
    const timer = createExerciseTimer('g1', false, sec(100));
    expect(computeExerciseSeconds(timer, T0)).toBe(0);
  });

  it('ignores an invalid resumedAt', () => {
    expect(
      computeExerciseSeconds(
        { groupId: 'g1', accumulatedSeconds: 12, resumedAt: 'invalid' },
        sec(100),
      ),
    ).toBe(12);
  });

  it('records the same duration for every exercise of a pair', () => {
    const next = recordDuration({ other: 5 }, ['a', 'b'], 90);
    expect(next).toEqual({ other: 5, a: 90, b: 90 });
    expect(getRecordedDuration(next, ['a', 'b'])).toBe(90);
  });

  it('clears a group duration without touching others', () => {
    const next = clearDuration({ a: 90, b: 90, c: 10 }, ['a', 'b']);
    expect(next).toEqual({ c: 10 });
    expect(getRecordedDuration(next, ['a', 'b'])).toBeNull();
  });

  it('returns null when there is no recorded duration', () => {
    expect(getRecordedDuration(undefined, ['a'])).toBeNull();
    expect(getRecordedDuration({}, ['a'])).toBeNull();
    expect(getRecordedDuration({ a: 0 }, ['a'])).toBe(0);
  });

  it('builds session rows only for timed exercises', () => {
    const rows = buildSessionExerciseDurations({ a: 90, b: 90 }, [
      { id: 'a', name: 'Supino' },
      { id: 'b', name: 'Crucifixo' },
      { id: 'c', name: 'Rosca' },
    ]);
    expect(rows).toEqual([
      { exerciseName: 'Supino', durationSeconds: 90 },
      { exerciseName: 'Crucifixo', durationSeconds: 90 },
    ]);
    expect(buildSessionExerciseDurations(undefined, [{ id: 'a', name: 'x' }])).toEqual([]);
  });

  it('formats mm:ss and h:mm:ss', () => {
    expect(formatExerciseTime(0)).toBe('00:00');
    expect(formatExerciseTime(133)).toBe('02:13');
    expect(formatExerciseTime(3725)).toBe('1:02:05');
  });

  describe('multiple timers', () => {
    it('migrates the legacy single timer into the map', () => {
      const legacy = createExerciseTimer('g1', false, T0);
      expect(readExerciseTimers({ exerciseTimer: legacy })).toEqual({ g1: legacy });
      expect(readExerciseTimers({ exerciseTimer: null })).toEqual({});
      expect(readExerciseTimers({})).toEqual({});
    });

    it('prefers the new map over the legacy field', () => {
      const a = createExerciseTimer('a', false, T0);
      const legacy = createExerciseTimer('old', false, T0);
      expect(readExerciseTimers({ exerciseTimers: { a }, exerciseTimer: legacy })).toEqual({ a });
    });

    it('keeps a closed timer only when a set was done', () => {
      expect(shouldKeepTimerOnClose(0)).toBe(false);
      expect(shouldKeepTimerOnClose(1)).toBe(true);
    });

    it('pauses every timer and removes one without touching the others', () => {
      const timers = {
        a: createExerciseTimer('a', false, T0),
        b: createExerciseTimer('b', false, sec(10)),
      };
      const paused = mapExerciseTimers(timers, t => pauseExerciseTimer(t, sec(30)));
      expect(computeExerciseSeconds(paused.a, sec(100))).toBe(30);
      expect(computeExerciseSeconds(paused.b, sec(100))).toBe(20);

      const rest = withoutTimer(paused, 'a');
      expect(Object.keys(rest)).toEqual(['b']);
      expect(withoutTimer(rest, 'missing')).toBe(rest);
    });
  });

  describe('reopenExerciseTiming (B3)', () => {
    const group = { id: 'g1', exerciseIds: ['a', 'b'] };

    it('turns the recorded time into a running timer that continues from it', () => {
      const result = reopenExerciseTiming({}, { a: 90, b: 90, c: 30 }, group, false, T0);
      expect(result.durations).toEqual({ c: 30 });
      expect(result.timers.g1).toEqual({
        groupId: 'g1',
        accumulatedSeconds: 90,
        resumedAt: '2026-12-21T10:00:00.000Z',
      });
      expect(computeExerciseSeconds(result.timers.g1, sec(15))).toBe(105);
    });

    it('stays frozen at the recorded time when the workout is paused', () => {
      const result = reopenExerciseTiming({}, { a: 90 }, group, true, T0);
      expect(result.timers.g1.resumedAt).toBeNull();
      expect(computeExerciseSeconds(result.timers.g1, sec(60))).toBe(90);
    });

    it('starts from zero when the group has no recorded time', () => {
      const result = reopenExerciseTiming({}, {}, group, false, T0);
      expect(result.timers.g1.accumulatedSeconds).toBe(0);
      expect(result.durations).toEqual({});
    });

    it('keeps an existing timer and other groups untouched', () => {
      const existing = createExerciseTimer('g1', false, sec(-30));
      const other = createExerciseTimer('g2', false, T0);
      const result = reopenExerciseTiming({ g1: existing, g2: other }, { a: 90 }, group, false, T0);
      expect(result.timers.g1).toBe(existing);
      expect(result.timers.g2).toBe(other);
      expect(result.durations).toEqual({});
    });

    it('records the total time again when the set is re-checked', () => {
      const reopened = reopenExerciseTiming({}, { a: 90, b: 90 }, group, false, T0);
      const seconds = computeExerciseSeconds(reopened.timers.g1, sec(20));
      expect(recordDuration(reopened.durations, group.exerciseIds, seconds)).toEqual({ a: 110, b: 110 });
    });
  });
});
