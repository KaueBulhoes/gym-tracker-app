import type { ExerciseWeight } from '../src/types/workout';
import type { WeightRow } from '../src/types/database';
import { rowToSession, weightToRow } from '../src/utils/caseMapper';
import {
  buildExerciseNoteItems,
  legacyNotesToNote,
  migrateStoredWeights,
  normalizeNote,
} from '../src/utils/exerciseNote';
import { normalizeStoredActiveWorkout } from '../src/utils/workoutTimer';

const base: ExerciseWeight = { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['20'] };

describe('normalizeNote / legacyNotesToNote', () => {
  it('trims and drops blank notes', () => {
    expect(normalizeNote('  subir  ')).toBe('subir');
    expect(normalizeNote('   ')).toBeUndefined();
    expect(normalizeNote(null)).toBeUndefined();
  });

  it('joins the non-blank legacy per-set notes, one per line', () => {
    expect(legacyNotesToNote(['', ' subir ', '', 'segurar 2s'])).toBe('subir\nsegurar 2s');
    expect(legacyNotesToNote(['', ' '])).toBeUndefined();
    expect(legacyNotesToNote(undefined)).toBeUndefined();
    expect(legacyNotesToNote('x')).toBeUndefined();
  });
});

describe('migrateStoredWeights', () => {
  it('converts the legacy notes array into note and drops notes', () => {
    const migrated = migrateStoredWeights({
      a: { ...base, notes: ['', 'subir', ''] },
      b: { ...base, exerciseId: 'b', notes: ['', ''] },
      c: { ...base, exerciseId: 'c', note: ' já novo ' },
    });
    expect(migrated.a).toEqual({ ...base, note: 'subir' });
    expect(migrated.b).toEqual({ ...base, exerciseId: 'b' });
    expect(migrated.c).toEqual({ ...base, exerciseId: 'c', note: 'já novo' });
  });

  it('ignores invalid payloads', () => {
    expect(migrateStoredWeights(null)).toEqual({});
    expect(migrateStoredWeights({ a: 'x' })).toEqual({});
  });

  it('runs when an active workout is loaded from AsyncStorage', () => {
    const workout = normalizeStoredActiveWorkout(
      {
        planId: 'p1',
        dayName: 'Push',
        startedAt: '2026-12-23T10:00:00.000Z',
        accumulatedSeconds: 0,
        isPaused: true,
        exerciseWeights: { a: { ...base, notes: ['aumentar pra 25', '', 'ok'] } },
      },
      Date.parse('2026-12-23T10:10:00.000Z'),
    );
    expect(workout?.exerciseWeights.a).toEqual({ ...base, note: 'aumentar pra 25\nok' });
  });
});

describe('caseMapper note', () => {
  it('sends the trimmed note and never the legacy notes', () => {
    const row = weightToRow({ ...base, weights: [''], note: ' anotar ' }, 's1');
    expect(row.note).toBe('anotar');
    expect(row.weights).toEqual(['']);
    expect('notes' in row).toBe(false);
  });

  it('omits note (column stays null) when there is none', () => {
    expect('note' in weightToRow(base, 's1')).toBe(false);
    expect('note' in weightToRow({ ...base, note: '  ' }, 's1')).toBe(false);
  });

  const session = (weights: Partial<WeightRow>[]) =>
    rowToSession({
      id: 's1',
      user_id: 'u1',
      plan_id: 'p1',
      day_name: 'Push',
      started_at: '2026-12-23T10:00:00.000Z',
      finished_at: '2026-12-23T11:00:00.000Z',
      duration_seconds: 3600,
      created_at: '2026-12-23T11:00:00.000Z',
      workout_session_feedback: [],
      workout_session_weights: weights.map((w, i) => ({
        id: `w${i}`,
        session_id: 's1',
        exercise_name: 'Supino',
        uniform: true,
        weights: ['20'],
        created_at: '2026-12-23T11:00:00.000Z',
        ...w,
      })),
    }).exerciseWeights;

  it('reads note, falling back to the legacy notes when note is null', () => {
    const [withNote, legacy, none] = session([
      { note: 'subir', notes: ['velho'] },
      { note: null, notes: ['', 'subir', 'ok'] },
      { note: null, notes: null },
    ]);
    expect(withNote.note).toBe('subir');
    expect(legacy.note).toBe('subir\nok');
    expect('note' in none).toBe(false);
  });
});

describe('buildExerciseNoteItems', () => {
  const weights: Record<string, ExerciseWeight> = {
    a: { ...base, note: 'subir' },
    b: { ...base, exerciseId: 'b', exerciseName: 'Crucifixo' },
  };

  it('lists the note without exercise name for a single exercise', () => {
    expect(buildExerciseNoteItems([{ id: 'a', name: 'Supino' }], weights)).toEqual([
      { key: 'a', exerciseName: null, text: 'subir' },
    ]);
  });

  it('prefixes the exercise name in a pair and skips exercises without note', () => {
    expect(
      buildExerciseNoteItems(
        [
          { id: 'a', name: 'Supino' },
          { id: 'b', name: 'Crucifixo' },
        ],
        weights,
      ),
    ).toEqual([{ key: 'a', exerciseName: 'Supino', text: 'subir' }]);
  });
});
