import { buildSavedSession } from '../src/utils/savedSession';
import { buildSessionId } from '../src/utils/sessionId';
import type { WorkoutSession } from '../src/types/workout';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('buildSessionId', () => {
  it('is a valid uuid and deterministic for the same workout', () => {
    const id = buildSessionId('user-1', '2026-12-23T10:00:00.000Z');
    expect(id).toMatch(UUID);
    expect(buildSessionId('user-1', '2026-12-23T10:00:00.000Z')).toBe(id);
  });

  it('differs per user and per start time', () => {
    const ids = new Set([
      buildSessionId('user-1', '2026-12-23T10:00:00.000Z'),
      buildSessionId('user-2', '2026-12-23T10:00:00.000Z'),
      buildSessionId('user-1', '2026-12-23T10:00:00.001Z'),
    ]);
    expect(ids.size).toBe(3);
  });

  it('has no collisions over many workouts', () => {
    const ids = new Set<string>();
    const base = Date.parse('2026-01-01T00:00:00.000Z');
    for (let i = 0; i < 20000; i++) {
      ids.add(buildSessionId('user-1', new Date(base + i * 997).toISOString()));
    }
    expect(ids.size).toBe(20000);
  });
});

describe('buildSavedSession', () => {
  const session: WorkoutSession = {
    id: 'local',
    planId: 'plan-1',
    dayName: 'Treino A',
    startedAt: '2026-12-23T10:00:00.000Z',
    finishedAt: '2026-12-23T11:00:00.000Z',
    durationSeconds: 3600,
    exerciseWeights: [{ exerciseId: 'ex-1', exerciseName: 'Supino', uniform: false, weights: ['40', '45'] }],
    feedback: { intensity: 'intense', difficultExercises: ['Supino'], comment: 'Bom' },
  };
  const row = {
    id: 'server-id',
    plan_id: 'plan-1',
    day_name: 'Treino A',
    started_at: '2026-12-23T10:00:00+00:00',
    finished_at: '2026-12-23T11:00:00+00:00',
    duration_seconds: 3600,
  };

  it('uses the server id and timestamps and keeps the sent children', () => {
    const saved = buildSavedSession(session, row);
    expect(saved.id).toBe('server-id');
    expect(saved.startedAt).toBe(row.started_at);
    expect(saved.finishedAt).toBe(row.finished_at);
    expect(saved.exerciseWeights).toBe(session.exerciseWeights);
    expect(saved.feedback).toEqual(session.feedback);
    expect(saved.exerciseDurations).toEqual([]);
  });

  it('normalizes a missing feedback to null', () => {
    const legacy = { ...session, feedback: undefined } as unknown as WorkoutSession;
    expect(buildSavedSession(legacy, row).feedback).toBeNull();
  });
});
