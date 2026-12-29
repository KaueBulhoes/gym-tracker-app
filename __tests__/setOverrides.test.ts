import type { Exercise, ExerciseWeight } from '../src/types/workout';
import { buildGroups, buildSetList } from '../src/utils/exerciseGroups';
import {
  applySetOverride,
  getSetRest,
  remapCompletedSets,
  toWeightModalExercises,
} from '../src/utils/setOverrides';

const bench: Exercise = { id: 'a', name: 'Supino', sets: '3', reps: '12', fixedReps: true, restSeconds: '60' };
const weight = (extra: Partial<ExerciseWeight>): ExerciseWeight => ({
  exerciseId: 'a',
  exerciseName: 'Supino',
  uniform: true,
  weights: [''],
  ...extra,
});

describe('applySetOverride', () => {
  it('keeps the plan exercise without overrides', () => {
    expect(applySetOverride(bench, undefined)).toBe(bench);
    expect(applySetOverride(bench, weight({}))).toBe(bench);
  });

  it('uses the session set list', () => {
    const four = applySetOverride(bench, weight({ setReps: ['12', '12', '12', '12'] }));
    expect(four).toMatchObject({ fixedReps: true, sets: '4', reps: '12' });

    const mixed = applySetOverride(bench, weight({ setReps: ['12', '12', '10'] }));
    expect(mixed.fixedReps).toBe(false);
    expect(mixed.repSchemes).toEqual([{ sets: '2', reps: '12' }, { sets: '1', reps: '10' }]);
    expect(buildSetList(mixed).map(s => s.reps)).toEqual(['12', '12', '10']);
  });
});

describe('getSetRest', () => {
  const [group] = buildGroups([bench]);
  const defaultRestOf = (ex: Exercise) => ex.restSeconds ?? '';

  it('falls back to the exercise default, last set included', () => {
    expect(getSetRest(group, {}, 2, defaultRestOf)).toBe(60);
  });

  it('uses the stored rest of the set', () => {
    const weights = { a: weight({ rests: ['90', '', '30'] }) };
    expect(getSetRest(group, weights, 0, defaultRestOf)).toBe(90);
    expect(getSetRest(group, weights, 1, defaultRestOf)).toBe(0);
    expect(getSetRest(group, weights, 2, defaultRestOf)).toBe(30);
  });
});

describe('remapCompletedSets', () => {
  it('keeps checked sets on their set after a removal and an addition', () => {
    // Old sets 0,1,2 with 0 and 2 checked; set 1 removed, one added at the end.
    expect(remapCompletedSets([0, 2], [0, 2, null])).toEqual([0, 1]);
  });
});

describe('toWeightModalExercises', () => {
  it('reports plan reps and session reps separately', () => {
    const session = applySetOverride(bench, weight({ setReps: ['12', '12'] }));
    const [group] = buildGroups([session]);
    const [modal] = toWeightModalExercises(group, [bench], ex => ex.restSeconds ?? '');
    expect(modal.planReps).toEqual(['12', '12', '12']);
    expect(modal.currentReps).toEqual(['12', '12']);
    expect(modal.defaultRest).toBe('60');
  });
});
