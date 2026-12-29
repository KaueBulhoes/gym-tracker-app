import type { ExerciseWeight, WorkoutSession } from '../src/types/workout';
import { MAX_EXERCISE_NOTE_LENGTH } from '../src/utils/exerciseNote';
import {
  addSetRow,
  buildInitialWeights,
  buildWeightInputs,
  removeSetRow,
  setDifferentWeights,
  toExerciseWeights,
  toSetSources,
  updateExerciseNote,
  updateRowRest,
  updateRowWeight,
  type WeightInputsState,
  type WeightModalExercise,
} from '../src/utils/weightInputs';

const bench: WeightModalExercise = {
  id: 'a',
  name: 'Supino',
  planReps: ['12', '12', '12'],
  currentReps: ['12', '12', '12'],
  defaultRest: '60',
};
const fly: WeightModalExercise = {
  id: 'b',
  name: 'Crucifixo',
  planReps: ['10', '10'],
  currentReps: ['10', '10'],
  defaultRest: '60',
};

const weightsOf = (state: WeightInputsState, id: string) => state.rows[id].map(r => r.weight);

describe('buildWeightInputs', () => {
  it('starts with an empty note when nothing is stored', () => {
    const state = buildWeightInputs([bench], {});
    expect(state.notes.a).toBe('');
    expect(weightsOf(state, 'a')).toEqual(['', '', '']);
  });

  it('loads weights stored without a note', () => {
    const old: ExerciseWeight = {
      exerciseId: 'a',
      exerciseName: 'Supino',
      uniform: true,
      weights: ['20'],
    };
    const state = buildWeightInputs([bench], { a: old });
    expect(weightsOf(state, 'a')).toEqual(['20', '20', '20']);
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
      {
        exerciseId: 'old-3',
        exerciseName: 'Remada',
        uniform: true,
        weights: ['40'],
        setReps: ['10', '10', '10', '10'],
        rests: ['90', '90', '90', '90'],
      },
    ],
  };

  it('carries the sets and rests of the last session', () => {
    const [weight] = buildInitialWeights(session, [{ id: 'r', name: 'Remada' }]);
    expect(weight.setReps).toEqual(['10', '10', '10', '10']);
    expect(weight.rests).toEqual(['90', '90', '90', '90']);
  });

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

describe('set grid (2026-12-29)', () => {
  it('fills each row with the default rest when none is stored', () => {
    const state = buildWeightInputs([bench], {});
    expect(state.rows.a.map(r => r.rest)).toEqual(['60', '60', '60']);
  });

  it('with equal sets, set 1 rest applies to every set', () => {
    const state = updateRowRest(buildWeightInputs([bench], {}), 'a', 0, '90');
    expect(state.rows.a.map(r => r.rest)).toEqual(['90', '90', '90']);
    expect(toExerciseWeights([bench], state)[0].rests).toEqual(['90', '90', '90']);
  });

  it('turning "Séries diferentes" off copies weight and rest of set 1', () => {
    let state = setDifferentWeights(buildWeightInputs([bench], {}), 'a', true);
    state = updateRowWeight(state, 'a', 0, '20');
    state = updateRowWeight(state, 'a', 2, '30');
    state = updateRowRest(state, 'a', 2, '45');
    state = setDifferentWeights(state, 'a', false);
    expect(weightsOf(state, 'a')).toEqual(['20', '20', '20']);
    expect(state.rows.a.map(r => r.rest)).toEqual(['60', '60', '60']);
  });

  it('opens with "Séries diferentes" on when stored rests differ', () => {
    const stored: ExerciseWeight = {
      exerciseId: 'a',
      exerciseName: 'Supino',
      uniform: true,
      weights: ['20'],
      rests: ['90', '60', '60'],
    };
    expect(buildWeightInputs([bench], { a: stored }).different.a).toBe(true);
    expect(buildWeightInputs([bench], {}).different.a).toBe(false);
  });

  it('loads stored rests and per-set weights', () => {
    const stored: ExerciseWeight = {
      exerciseId: 'a',
      exerciseName: 'Supino',
      uniform: false,
      weights: ['20', '22'],
      rests: ['90', '60', ''],
    };
    const state = buildWeightInputs([bench], { a: stored });
    expect(weightsOf(state, 'a')).toEqual(['20', '22', '']);
    expect(state.rows.a.map(r => r.rest)).toEqual(['90', '60', '']);
  });

  it('changes every row while weights are uniform, only one otherwise', () => {
    let state = updateRowWeight(buildWeightInputs([bench], {}), 'a', 1, '25');
    expect(weightsOf(state, 'a')).toEqual(['25', '25', '25']);
    state = updateRowWeight(setDifferentWeights(state, 'a', true), 'a', 2, '30');
    expect(weightsOf(state, 'a')).toEqual(['25', '25', '30']);
    expect(weightsOf(setDifferentWeights(state, 'a', false), 'a')).toEqual(['25', '25', '25']);
  });

  it('keeps the rest of the same set in sync in a pair', () => {
    let state = setDifferentWeights(buildWeightInputs([bench, fly], {}), 'a', true);
    state = updateRowRest(state, 'a', 1, '45s');
    expect(state.rows.a[1].rest).toBe('45');
    expect(state.rows.b[1].rest).toBe('45');
    expect(state.rows.a[0].rest).toBe('60');
  });

  it('adds a set copying the last one and saves the new set list', () => {
    let state = updateRowWeight(buildWeightInputs([bench], {}), 'a', 0, '20');
    state = addSetRow(state, bench);
    expect(state.rows.a).toHaveLength(4);
    expect(state.rows.a[3]).toMatchObject({ sourceIndex: null, reps: '12', weight: '20', rest: '60' });
    const [weight] = toExerciseWeights([bench], state);
    expect(weight.setReps).toEqual(['12', '12', '12', '12']);
    expect(weight.rests).toBeUndefined();
    expect(toSetSources([bench], state).a).toEqual([0, 1, 2, null]);
  });

  it('removes a set but never the last one', () => {
    let state = removeSetRow(buildWeightInputs([fly], {}), 'b', 0);
    expect(toSetSources([fly], state).b).toEqual([1]);
    state = removeSetRow(state, 'b', 0);
    expect(state.rows.b).toHaveLength(1);
    expect(toExerciseWeights([fly], state)[0].setReps).toEqual(['10']);
  });

  it('omits sets and rests that match the plan', () => {
    const [weight] = toExerciseWeights([bench], buildWeightInputs([bench], {}));
    expect('setReps' in weight).toBe(false);
    expect('rests' in weight).toBe(false);
  });

  it('saves every rest when one of them changes', () => {
    const different = setDifferentWeights(buildWeightInputs([bench], {}), 'a', true);
    const state = updateRowRest(different, 'a', 2, '');
    expect(toExerciseWeights([bench], state)[0].rests).toEqual(['60', '60', '']);
  });
});
