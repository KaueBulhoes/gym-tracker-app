import { AppError } from '../src/types/errors';
import type { WorkoutSession } from '../src/types/workout';
import { buildSessionId } from '../src/utils/sessionId';

/**
 * Fake Supabase: every request takes MOCK_RTT ms (mockDb timers) and honors the
 * abort signal like postgrest-js (resolves with an AbortError-shaped error).
 */
const MOCK_RTT = 100;
type Result = { data?: unknown; error: { code?: string; message: string } | null };
type Behavior = (table: string, op: string, payload: unknown) => Result | 'hang';

const mockDb = {
  sessions: new Set<string>(),
  children: [] as { table: string; sessionId: string }[],
  calls: [] as { table: string; op: string }[],
  behavior: null as Behavior | null,
};

const mockDefaultBehavior: Behavior = (table, op, payload) => {
  if (table === 'workout_sessions' && op === 'insert') {
    const row = payload as { id: string };
    if (mockDb.sessions.has(row.id)) {
      return { error: { code: '23505', message: 'duplicate key' } };
    }
    mockDb.sessions.add(row.id);
    return { data: { ...row, created_at: 'now' }, error: null };
  }
  if (table === 'workout_sessions' && op === 'delete') {
    return { error: null };
  }
  const rows = Array.isArray(payload) ? payload : [payload];
  rows.forEach(r => mockDb.children.push({ table, sessionId: (r as { session_id: string }).session_id }));
  return { error: null };
};

jest.mock('../src/services/supabase', () => {
  const makeBuilder = (table: string) => {
    let op = 'select';
    let payload: unknown = null;
    let eqId: string | null = null;
    let signal: AbortSignal | null = null;
    const builder = {
      insert: (p: unknown) => { op = 'insert'; payload = p; return builder; },
      delete: () => { op = 'delete'; return builder; },
      eq: (_col: string, value: string) => { eqId = value; return builder; },
      select: () => builder,
      single: () => builder,
      abortSignal: (s: AbortSignal) => { signal = s; return builder; },
      then: (resolve: (r: Result) => void) => {
        mockDb.calls.push({ table, op });
        const abortedResult: Result = { error: { code: '', message: 'AbortError: aborted' } };
        if (signal?.aborted) {
          resolve(abortedResult);
          return;
        }
        signal?.addEventListener('abort', () => resolve(abortedResult));
        setTimeout(() => {
          const behavior = mockDb.behavior ?? mockDefaultBehavior;
          const result = behavior(table, op, payload);
          if (result === 'hang') {
            return;
          }
          if (table === 'workout_sessions' && op === 'delete' && eqId && !result.error) {
            mockDb.sessions.delete(eqId);
            mockDb.children = mockDb.children.filter(c => c.sessionId !== eqId);
          }
          resolve(result);
        }, MOCK_RTT);
      },
    };
    return builder;
  };
  return {
    supabase: {
      auth: {
        getSession: () => Promise.resolve({ data: { session: { user: { id: 'user-1' } } } }),
      },
      from: (table: string) => makeBuilder(table),
    },
  };
});

import { SAVE_SESSION_TIMEOUT_MS, workoutService } from '../src/services/workoutService';

const session: WorkoutSession = {
  id: 'local',
  planId: 'plan-1',
  dayName: 'Treino A',
  startedAt: '2026-12-23T10:00:00.000Z',
  finishedAt: '2026-12-23T11:00:00.000Z',
  durationSeconds: 3600,
  exerciseWeights: [{ exerciseId: 'ex-1', exerciseName: 'Supino', uniform: true, weights: ['40'] }],
  exerciseDurations: [{ exerciseName: 'Supino', durationSeconds: 300 }],
  feedback: { intensity: 'moderate', difficultExercises: [], comment: null },
};
const expectedId = buildSessionId('user-1', session.startedAt);

/** Advances mockDb time MOCK_RTT by MOCK_RTT until the promise settles; returns the round trips used. */
const settle = async <T>(promise: Promise<T>, maxRounds = 400) => {
  let done = false;
  let value: T | undefined;
  let error: unknown;
  promise.then(v => { value = v; done = true; }, e => { error = e; done = true; });
  let rounds = 0;
  while (!done && rounds < maxRounds) {
    await jest.advanceTimersByTimeAsync(MOCK_RTT);
    rounds += 1;
  }
  return { rounds, value, error };
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  mockDb.sessions.clear();
  mockDb.children = [];
  mockDb.calls = [];
  mockDb.behavior = null;
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('workoutService.saveSession (B4)', () => {
  it('saves in 2 sequential round trips with children in parallel and no re-fetch', async () => {
    const { rounds, value } = await settle(workoutService.saveSession(session));
    expect(rounds).toBe(2);
    expect(value).toEqual({ ...session, id: expectedId });
    expect(mockDb.calls.map(c => `${c.table}:${c.op}`)).toEqual([
      'workout_sessions:insert',
      'workout_session_weights:insert',
      'workout_session_exercise_times:insert',
      'workout_session_feedback:insert',
    ]);
    expect(mockDb.children.every(c => c.sessionId === expectedId)).toBe(true);
  });

  it('rolls the session back when a child insert fails', async () => {
    mockDb.behavior = (table, op, payload) =>
      table === 'workout_session_weights'
        ? { error: { code: '42501', message: 'denied' } }
        : mockDefaultBehavior(table, op, payload);
    const { error } = await settle(workoutService.saveSession(session));
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe('PERMISSION_DENIED');
    expect(mockDb.calls).toContainEqual({ table: 'workout_sessions', op: 'delete' });
    expect(mockDb.sessions.size).toBe(0);
  });

  it('gives up after the timeout with a friendly TIMEOUT error and sends no rollback', async () => {
    mockDb.behavior = () => 'hang';
    const { error, rounds } = await settle(workoutService.saveSession(session));
    expect((error as AppError).code).toBe('TIMEOUT');
    expect((error as AppError).message).toMatch(/continua salvo no aparelho/);
    expect(rounds * MOCK_RTT).toBe(SAVE_SESSION_TIMEOUT_MS);
    // A late DELETE could remove the session of a successful retry.
    expect(mockDb.calls).not.toContainEqual({ table: 'workout_sessions', op: 'delete' });
  });

  it('does not roll back when a child insert fails with a network error', async () => {
    mockDb.behavior = (table, op, payload) =>
      table === 'workout_session_feedback'
        ? { error: { code: '', message: 'TypeError: Network request failed' } }
        : mockDefaultBehavior(table, op, payload);
    const { error } = await settle(workoutService.saveSession(session));
    expect((error as AppError).code).toBe('NETWORK_ERROR');
    expect(mockDb.calls).not.toContainEqual({ table: 'workout_sessions', op: 'delete' });
    // The retry replaces the leftover session (23505 → delete → insert).
    mockDb.behavior = null;
    const retry = await settle(workoutService.saveSession(session));
    expect(retry.value?.id).toBe(expectedId);
    expect(mockDb.sessions.size).toBe(1);
    expect(mockDb.children.filter(c => c.table === 'workout_session_weights')).toHaveLength(1);
  });

  it('a retry after a lost response does not duplicate the session', async () => {
    // 1st attempt: the session row is committed but every response is lost.
    mockDb.behavior = (table, op, payload) => {
      if (table === 'workout_sessions' && op === 'insert') {
        mockDefaultBehavior(table, op, payload);
      }
      return 'hang';
    };
    const first = await settle(workoutService.saveSession(session));
    expect((first.error as AppError).code).toBe('TIMEOUT');
    expect(mockDb.sessions.size).toBe(1);

    // Retry with a healthy network: same id, replaced instead of duplicated.
    mockDb.behavior = null;
    const retry = await settle(workoutService.saveSession(session));
    expect(retry.error).toBeUndefined();
    expect(retry.value?.id).toBe(expectedId);
    expect(mockDb.sessions.size).toBe(1);
    expect(mockDb.children.filter(c => c.table === 'workout_session_weights')).toHaveLength(1);
  });
});
