import type { ExerciseWeight, WorkoutSession } from '../src/types/workout';
import {
  MAX_SET_NOTE_LENGTH,
  buildInitialWeights,
  buildWeightInputs,
  hasAnyNote,
  toExerciseWeights,
  updateSetNote,
  type WeightModalExercise,
} from '../src/utils/weightInputs';
import { weightToRow } from '../src/utils/caseMapper';

const bench: WeightModalExercise = { id: 'a', name: 'Supino', totalSets: 3 };
const fly: WeightModalExercise = { id: 'b', name: 'Crucifixo', totalSets: 2 };

describe('buildWeightInputs', () => {
  it('starts empty notes, one per set, when nothing is stored', () => {
    const state = buildWeightInputs([bench], {});
    expect(state.notes.a).toEqual(['', '', '']);
    expect(state.inputs.a).toEqual(['', '', '']);
  });

  it('loads weights stored before notes existed (no notes field)', () => {
    const old: ExerciseWeight = {
      exerciseId: 'a',
      exerciseName: 'Supino',
      uniform: true,
      weights: ['20'],
    };
    const state = buildWeightInputs([bench], { a: old });
    expect(state.inputs.a).toEqual(['20', '20', '20']);
    expect(state.notes.a).toEqual(['', '', '']);
  });

  it('pads and cuts stored notes to the number of sets', () => {
    const stored: Record<string, ExerciseWeight> = {
      a: { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['20'], notes: ['x'] },
      b: { exerciseId: 'b', exerciseName: 'Crucifixo', uniform: true, weights: [''], notes: ['1', '2', '3'] },
    };
    const state = buildWeightInputs([bench, fly], stored);
    expect(state.notes.a).toEqual(['x', '', '']);
    expect(state.notes.b).toEqual(['1', '2']);
  });
});

describe('updateSetNote', () => {
  it('changes only the given set and does not mutate the previous state', () => {
    const state = buildWeightInputs([bench], {});
    const next = updateSetNote(state, 'a', 1, 'aumentar pra 25');
    expect(next.notes.a).toEqual(['', 'aumentar pra 25', '']);
    expect(state.notes.a).toEqual(['', '', '']);
  });

  it('caps the note length', () => {
    const state = buildWeightInputs([bench], {});
    const next = updateSetNote(state, 'a', 0, 'x'.repeat(200));
    expect(next.notes.a[0]).toHaveLength(MAX_SET_NOTE_LENGTH);
  });
});

describe('toExerciseWeights', () => {
  it('keeps notes per set even with uniform weights', () => {
    const state = updateSetNote(buildWeightInputs([bench], {}), 'a', 1, ' aumentar pra 25 ');
    const [weight] = toExerciseWeights([bench], state);
    expect(weight.uniform).toBe(true);
    expect(weight.weights).toEqual(['']);
    expect(weight.notes).toEqual(['', 'aumentar pra 25', '']);
  });

  it('omits notes when every note is blank', () => {
    const state = updateSetNote(buildWeightInputs([bench], {}), 'a', 0, '   ');
    const [weight] = toExerciseWeights([bench], state);
    expect(weight.notes).toBeUndefined();
  });

  it('keeps each paired exercise notes separate', () => {
    let state = buildWeightInputs([bench, fly], {});
    state = updateSetNote(state, 'b', 0, 'segurar 2s');
    const [a, b] = toExerciseWeights([bench, fly], state);
    expect(a.notes).toBeUndefined();
    expect(b.notes).toEqual(['segurar 2s', '']);
  });
});

describe('hasAnyNote', () => {
  it('detects non-blank notes', () => {
    expect(hasAnyNote(undefined)).toBe(false);
    expect(hasAnyNote(['', ' '])).toBe(false);
    expect(hasAnyNote(['', 'ok'])).toBe(true);
  });
});

describe('weightToRow notes', () => {
  const base: ExerciseWeight = { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['20'] };

  it('sends notes when there is at least one', () => {
    const row = weightToRow({ ...base, notes: ['', 'aumentar pra 25', ''] }, 's1');
    expect(row.notes).toEqual(['', 'aumentar pra 25', '']);
  });

  it('omits notes (column stays null) when there is none', () => {
    expect('notes' in weightToRow(base, 's1')).toBe(false);
    expect('notes' in weightToRow({ ...base, notes: ['', ''] }, 's1')).toBe(false);
  });

  it('sends a row with notes even without weight', () => {
    const row = weightToRow({ ...base, weights: [''], notes: ['anotar'] }, 's1');
    expect(row.weights).toEqual(['']);
    expect(row.notes).toEqual(['anotar']);
  });
});

describe('buildInitialWeights', () => {
  const session: WorkoutSession = {
    id: 's1',
    planId: 'p1',
    dayName: 'Push',
    startedAt: '2026-12-22T10:00:00.000Z',
    finishedAt: '2026-12-22T11:00:00.000Z',
    durationSeconds: 3600,
    feedback: null,
    exerciseWeights: [
      { exerciseId: 'old-id', exerciseName: 'Supino', uniform: true, weights: ['30'], notes: ['', 'subir'] },
    ],
  };

  it('returns nothing without a previous session', () => {
    expect(buildInitialWeights(undefined, [{ id: 'a', name: 'Supino' }])).toEqual([]);
  });

  it('matches by name and keeps weights and notes under the current id', () => {
    expect(
      buildInitialWeights(session, [
        { id: 'a', name: 'Supino' },
        { id: 'b', name: 'Crucifixo' },
      ]),
    ).toEqual([
      { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['30'], notes: ['', 'subir'] },
    ]);
  });
});
