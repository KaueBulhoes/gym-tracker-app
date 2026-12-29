import type { Exercise, ExerciseWeight } from '../src/types/workout';
import { computeWorkoutProgress, formatVolume } from '../src/utils/workoutProgress';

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

describe('computeWorkoutProgress', () => {
  it('counts total sets and starts at zero', () => {
    const result = computeWorkoutProgress([ex('a'), ex('b', { sets: '4' })], {}, {});
    expect(result).toEqual({ volumeKg: 0, completedSets: 0, totalSets: 7 });
  });

  it('sums weight × reps of completed sets only', () => {
    const result = computeWorkoutProgress(
      [ex('a'), ex('b')],
      { a: [0, 1], b: [0] },
      { a: weight('a', true, ['20']), b: weight('b', false, ['10', '50', '50']) },
    );
    expect(result.completedSets).toBe(3);
    expect(result.volumeKg).toBe(20 * 10 * 2 + 10 * 10);
  });

  it('parses comma decimals, rep ranges and ignores missing weights', () => {
    const result = computeWorkoutProgress(
      [
        ex('a', { reps: '8-10' }),
        ex('b', { fixedReps: false, repSchemes: [{ sets: '1', reps: 'falha' }] }),
        ex('c'),
      ],
      { a: [0], b: [0], c: [0] },
      { a: weight('a', true, ['22,5']), b: weight('b', true, ['30']) },
    );
    expect(result.volumeKg).toBe(22.5 * 8);
    expect(result.completedSets).toBe(3);
  });

  it('ignores completed indexes beyond the set list', () => {
    const result = computeWorkoutProgress([ex('a', { sets: '2' })], { a: [0, 5] }, {});
    expect(result.completedSets).toBe(1);
    expect(result.totalSets).toBe(2);
  });
});

describe('formatVolume', () => {
  it('rounds and adds thousands separator', () => {
    expect(formatVolume(0)).toBe('0 kg');
    expect(formatVolume(950.4)).toBe('950 kg');
    expect(formatVolume(12500.6)).toBe('12.501 kg');
  });
});
