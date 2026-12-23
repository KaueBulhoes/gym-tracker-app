import type { ActiveWorkout, ExerciseTimer } from '../src/types/workout';
import {
  completeExerciseTiming,
  getPlayState,
  reopenAfterUncheck,
  startExerciseTiming,
  syncTimersWithActive,
  timersOutOfSync,
} from '../src/utils/activeExercise';
import { computeExerciseSeconds } from '../src/utils/exerciseTimer';
import { normalizeStoredActiveWorkout } from '../src/utils/workoutTimer';

const T0 = Date.parse('2026-12-23T10:00:00.000Z');
const sec = (s: number) => T0 + s * 1000;
const iso = (ms: number) => new Date(ms).toISOString();

type Timing = Pick<
  ActiveWorkout,
  'isPaused' | 'activeGroupId' | 'exerciseTimers' | 'exerciseDurations' | 'completedSets'
>;

const base = (overrides: Partial<Timing> = {}): Timing => ({
  isPaused: false,
  activeGroupId: null,
  exerciseTimers: {},
  exerciseDurations: {},
  completedSets: {},
  ...overrides,
});

const running = (groupId: string, startedAt: number, accumulated = 0): ExerciseTimer => ({
  groupId,
  accumulatedSeconds: accumulated,
  resumedAt: iso(startedAt),
});

const A = { id: 'a', exerciseIds: ['a'] };
const B = { id: 'b', exerciseIds: ['b', 'b2'] };

/** Applies a patch like the store does. */
const apply = (state: Timing, patch: Partial<Timing>): Timing => ({ ...state, ...patch });

describe('activeExercise (F3)', () => {
  it('play starts the timer and makes the group active', () => {
    const next = apply(base(), startExerciseTiming(base(), A, T0));
    expect(next.activeGroupId).toBe('a');
    expect(computeExerciseSeconds(next.exerciseTimers!.a, sec(30))).toBe(30);
  });

  it('play while paused makes the group active with a frozen timer', () => {
    const next = apply(base({ isPaused: true }), startExerciseTiming(base({ isPaused: true }), A, T0));
    expect(next.activeGroupId).toBe('a');
    expect(next.exerciseTimers!.a.resumedAt).toBeNull();
  });

  it('switching pauses the previous one, keeps its time and continues later', () => {
    let state = apply(base(), startExerciseTiming(base(), A, T0));
    state = apply(state, startExerciseTiming(state, B, sec(60)));
    expect(state.activeGroupId).toBe('b');
    expect(state.exerciseTimers!.a.resumedAt).toBeNull();
    expect(computeExerciseSeconds(state.exerciseTimers!.a, sec(500))).toBe(60);
    expect(computeExerciseSeconds(state.exerciseTimers!.b, sec(90))).toBe(30);

    state = apply(state, startExerciseTiming(state, A, sec(100)));
    expect(state.activeGroupId).toBe('a');
    expect(computeExerciseSeconds(state.exerciseTimers!.a, sec(110))).toBe(70);
    expect(computeExerciseSeconds(state.exerciseTimers!.b, sec(500))).toBe(40);
  });

  it('completing records the time and clears the active group', () => {
    const state = apply(base(), startExerciseTiming(base(), B, T0));
    const done = apply(state, completeExerciseTiming(state, B, sec(95)));
    expect(done.activeGroupId).toBeNull();
    expect(done.exerciseTimers).toEqual({});
    expect(done.exerciseDurations).toEqual({ b: 95, b2: 95 });
  });

  it('completing a non-active timed group keeps the active one', () => {
    let state = apply(base(), startExerciseTiming(base(), A, T0));
    state = apply(state, startExerciseTiming(state, B, sec(20)));
    const done = apply(state, completeExerciseTiming(state, A, sec(300)));
    expect(done.activeGroupId).toBe('b');
    expect(done.exerciseDurations).toEqual({ a: 20 });
  });

  it('completing a group never timed changes nothing', () => {
    expect(completeExerciseTiming(base(), A, T0)).toEqual({});
    expect(completeExerciseTiming(base({ activeGroupId: 'a' }), A, T0)).toEqual({ activeGroupId: null });
  });

  it('reopening (B3) with no active group makes it active and continues the time', () => {
    const state = base({ exerciseDurations: { a: 80 } });
    const next = apply(state, reopenAfterUncheck(state, A, T0));
    expect(next.activeGroupId).toBe('a');
    expect(next.exerciseDurations).toEqual({});
    expect(computeExerciseSeconds(next.exerciseTimers!.a, sec(10))).toBe(90);
  });

  it('reopening (B3) while another is active keeps the time paused', () => {
    const state = base({
      activeGroupId: 'b',
      exerciseTimers: { b: running('b', T0) },
      exerciseDurations: { a: 80 },
    });
    const next = apply(state, reopenAfterUncheck(state, A, sec(5)));
    expect(next.activeGroupId).toBe('b');
    expect(next.exerciseTimers!.a.resumedAt).toBeNull();
    expect(computeExerciseSeconds(next.exerciseTimers!.a, sec(500))).toBe(80);
    expect(next.exerciseTimers!.b.resumedAt).toBe(iso(T0));
  });

  it('reopening a group that was never timed starts nothing', () => {
    expect(reopenAfterUncheck(base(), A, T0)).toEqual({});
  });

  it('only the active timer runs, and none while paused', () => {
    const timers = { a: running('a', T0), b: running('b', T0) };
    expect(timersOutOfSync(timers, 'a', false)).toBe(true);
    const synced = syncTimersWithActive(timers, 'a', false, sec(10));
    expect(synced.a.resumedAt).toBe(iso(T0));
    expect(computeExerciseSeconds(synced.b, sec(100))).toBe(10);
    expect(timersOutOfSync(synced, 'a', false)).toBe(false);

    const paused = syncTimersWithActive(synced, 'a', true, sec(20));
    expect(paused.a.resumedAt).toBeNull();
    expect(timersOutOfSync(paused, 'a', true)).toBe(false);
    expect(syncTimersWithActive(paused, 'a', false, sec(30)).a.resumedAt).toBe(iso(sec(30)));
  });

  it('legacy payloads (no active group) pause every running timer', () => {
    const timers = { a: running('a', T0, 5) };
    expect(timersOutOfSync(timers, null, false)).toBe(true);
    expect(computeExerciseSeconds(syncTimersWithActive(timers, null, false, sec(10)).a, sec(99))).toBe(15);
  });

  it('play state: done wins, then active, else idle', () => {
    expect(getPlayState('a', 'a', true)).toBe('done');
    expect(getPlayState('a', 'a', false)).toBe('active');
    expect(getPlayState('a', 'b', false)).toBe('idle');
    expect(getPlayState('a', null, false)).toBe('idle');
  });

  it('normalizes activeGroupId from storage (missing = null)', () => {
    const raw = { planId: 'p', dayName: 'Push', completedSets: {}, exerciseWeights: {} };
    expect(normalizeStoredActiveWorkout(raw, T0)?.activeGroupId).toBeNull();
    expect(normalizeStoredActiveWorkout({ ...raw, activeGroupId: 'a' }, T0)?.activeGroupId).toBe('a');
    expect(normalizeStoredActiveWorkout({ ...raw, activeGroupId: 3 }, T0)?.activeGroupId).toBeNull();
  });
});
