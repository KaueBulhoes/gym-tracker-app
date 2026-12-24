import type { ExerciseWeight, WorkoutSession } from '../src/types/workout';
import { MAX_EXERCISE_NOTE_LENGTH } from '../src/utils/exerciseNote';
import {
  buildInitialWeights,
  buildWeightInputs,
  toExerciseWeights,
  updateExerciseNote,
  type WeightModalExercise,
} from '../src/utils/weightInputs';

const bench: WeightModalExercise = { id: 'a', name: 'Supino', totalSets: 3 };
const fly: WeightModalExercise = { id: 'b', name: 'Crucifixo', totalSets: 2 };

describe('buildWeightInputs', () => {
  it('starts with an empty note when nothing is stored', () => {
    const state = buildWeightInputs([bench], {});
    expect(state.notes.a).toBe('');
    expect(state.inputs.a).toEqual(['', '', '']);
  });

  it('loads weights stored without a note', () => {
    const old: ExerciseWeight = {
      exerciseId: 'a',
      exerciseName: 'Supino',
      uniform: true,
      weights: ['20'],
    };
    const state = buildWeightInputs([bench], { a: old });
    expect(state.inputs.a).toEqual(['20', '20', '20']);
    expect(state.notes.a).toBe('');
  });

  it('loads each exercise note of a pair', () => {
    const stored: Record<string, ExerciseWeight> = {
      a: { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['20'], note: 'subir' },
      b: { exerciseId: 'b', exerciseName: 'Crucifixo', uniform: true, weights: [''] },
    };
    const state = buildWeightInputs([bench, fly], stored);
    expect(state.notes).toEqual({ a: 'subir', b: '' });
  });
});

describe('updateExerciseNote', () => {
  it('changes only the given exercise and does not mutate the previous state', () => {
    const state = buildWeightInputs([bench, fly], {});
    const next = updateExerciseNote(state, 'a', 'aumentar pra 25');
    expect(next.notes).toEqual({ a: 'aumentar pra 25', b: '' });
    expect(state.notes.a).toBe('');
  });

  it('caps the note length', () => {
    const state = buildWeightInputs([bench], {});
    const next = updateExerciseNote(state, 'a', 'x'.repeat(400));
    expect(next.notes.a).toHaveLength(MAX_EXERCISE_NOTE_LENGTH);
  });
});

describe('toExerciseWeights', () => {
  it('saves the trimmed note, even without weight', () => {
    const state = updateExerciseNote(buildWeightInputs([bench], {}), 'a', ' aumentar pra 25 ');
    const [weight] = toExerciseWeights([bench], state);
    expect(weight.weights).toEqual(['']);
    expect(weight.note).toBe('aumentar pra 25');
  });

  it('keeps line breaks inside the note', () => {
    const state = updateExerciseNote(buildWeightInputs([bench], {}), 'a', 'linha 1\nlinha 2\n');
    expect(toExerciseWeights([bench], state)[0].note).toBe('linha 1\nlinha 2');
  });

  it('omits the note when blank', () => {
    const state = updateExerciseNote(buildWeightInputs([bench], {}), 'a', '   ');
    const [weight] = toExerciseWeights([bench], state);
    expect('note' in weight).toBe(false);
  });

  it('keeps each paired exercise note separate', () => {
    let state = buildWeightInputs([bench, fly], {});
    state = updateExerciseNote(state, 'b', 'segurar 2s');
    const [a, b] = toExerciseWeights([bench, fly], state);
    expect(a.note).toBeUndefined();
    expect(b.note).toBe('segurar 2s');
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
      { exerciseId: 'old-id', exerciseName: 'Supino', uniform: true, weights: ['30'], note: 'subir' },
      { exerciseId: 'old-2', exerciseName: 'Crucifixo', uniform: true, weights: ['10'] },
    ],
  };

  it('returns nothing without a previous session', () => {
    expect(buildInitialWeights(undefined, [{ id: 'a', name: 'Supino' }])).toEqual([]);
  });

  it('matches by name and keeps weights and note under the current id', () => {
    expect(
      buildInitialWeights(session, [
        { id: 'a', name: 'Supino' },
        { id: 'b', name: 'Crucifixo' },
        { id: 'c', name: 'Desenvolvimento' },
      ]),
    ).toEqual([
      { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['30'], note: 'subir' },
      { exerciseId: 'b', exerciseName: 'Crucifixo', uniform: true, weights: ['10'] },
    ]);
  });
});
