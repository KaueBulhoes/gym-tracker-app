import type { Exercise, ExerciseWeight } from '../src/types/workout';
import {
  countGroupSets,
  buildGroupSchemeLabel,
  buildGroupSetList,
  buildGroupWeightLabel,
  buildGroups,
  buildSetList,
  countGroupCompletedSets,
  getGroupName,
  isGroupCompleted,
  isGroupSetCompleted,
  toSetCountExercises,
  toTimedGroup,
} from '../src/utils/exerciseGroups';

const ex = (id: string, overrides: Partial<Exercise> = {}): Exercise => ({
  id,
  name: id.toUpperCase(),
  sets: '3',
  reps: '10',
  fixedReps: true,
  ...overrides,
});

const weight = (exerciseId: string, uniform: boolean, weights: string[]): ExerciseWeight => ({
  exerciseId,
  exerciseName: exerciseId,
  uniform,
  weights,
});

describe('exerciseGroups', () => {
  it('builds the set list from fixed reps and from rep schemes', () => {
    expect(buildSetList(ex('a', { sets: '2' }))).toEqual([
      { index: 0, reps: '10' },
      { index: 1, reps: '10' },
    ]);
    const schemes = ex('b', {
      fixedReps: false,
      repSchemes: [
        { sets: '1', reps: '12' },
        { sets: '2', reps: '8' },
      ],
    });
    expect(buildSetList(schemes).map(s => s.reps)).toEqual(['12', '8', '8']);
    expect(buildSetList(ex('c', { sets: 'x' }))).toHaveLength(1);
  });

  it('pairs conjugated exercises only when the partner is next', () => {
    const a = ex('a', { conjugatedId: 'b' });
    const groups = buildGroups([a, ex('b'), ex('c'), ex('d', { conjugatedId: 'zz' })]);
    expect(groups.map(g => [g.id, g.isPair, g.exercises.length])).toEqual([
      ['a', true, 2],
      ['c', false, 1],
      ['d', false, 1],
    ]);
    expect(getGroupName(groups[0])).toBe('A + B');
    expect(toTimedGroup(groups[0])).toEqual({ id: 'a', exerciseIds: ['a', 'b'] });
  });

  it('tracks completion of a pair with different set counts', () => {
    const [pair] = buildGroups([ex('a', { conjugatedId: 'b', sets: '3' }), ex('b', { sets: '2' })]);
    expect(buildGroupSetList(pair)).toEqual([
      { index: 0, reps: ['10', '10'] },
      { index: 1, reps: ['10', '10'] },
      { index: 2, reps: ['10', null] },
    ]);
    const sets = { a: [0, 1, 2], b: [0] };
    expect(isGroupCompleted(pair, sets)).toBe(false);
    expect(countGroupCompletedSets(pair, sets)).toBe(4);
    expect(isGroupSetCompleted(pair, sets, 0)).toBe(true);
    expect(isGroupSetCompleted(pair, sets, 1)).toBe(false);
    // Set 3 only exists in A, so A alone decides.
    expect(isGroupSetCompleted(pair, sets, 2)).toBe(true);
    expect(isGroupSetCompleted(pair, sets, 5)).toBe(false);
    expect(isGroupCompleted(pair, { a: [0, 1, 2], b: [0, 1] })).toBe(true);
  });

  it('labels the scheme of single and paired groups', () => {
    const [single] = buildGroups([ex('a', { sets: '4', reps: '8' })]);
    expect(buildGroupSchemeLabel(single)).toBe('4x8');
    const [same] = buildGroups([ex('a', { conjugatedId: 'b' }), ex('b', { reps: '12' })]);
    expect(buildGroupSchemeLabel(same)).toBe('3x 10 + 12');
    const [diff] = buildGroups([ex('a', { conjugatedId: 'b' }), ex('b', { sets: '2' })]);
    expect(buildGroupSchemeLabel(diff)).toBe('3x10  ·  2x10');
  });

  it('labels the weight per set, uniform or per set', () => {
    const [pair] = buildGroups([ex('a', { conjugatedId: 'b', sets: '3' }), ex('b', { sets: '2' })]);
    const weights = { a: weight('a', true, ['20']), b: weight('b', false, ['10', ''] ) };
    expect(buildGroupWeightLabel(pair, weights, 0)).toBe('20 + 10 kg');
    expect(buildGroupWeightLabel(pair, weights, 1)).toBe('20 + - kg');
    expect(buildGroupWeightLabel(pair, {}, 0)).toBe('-');
    expect(toSetCountExercises(pair)).toEqual([
      { id: 'a', name: 'A', totalSets: 3 },
      { id: 'b', name: 'B', totalSets: 2 },
    ]);
  });
});

describe('countGroupSets (2026-12-29)', () => {
  it('counts the longest exercise of a pair', () => {
    const [pair] = buildGroups([
      { id: 'x', name: 'A', sets: '3', reps: '10', fixedReps: true, conjugatedId: 'y' },
      { id: 'y', name: 'B', sets: '4', reps: '10', fixedReps: true },
    ]);
    expect(countGroupSets(pair)).toBe(4);
  });
});
