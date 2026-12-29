import type { Exercise, ExerciseWeight, RepScheme } from '../types/workout';
import { buildSetList, exercisesWithSet, type ExerciseGroup } from './exerciseGroups';
import type { WeightModalExercise } from './weightInputs';

/**
 * Session-only set changes made in the weight modal (2026-12-29): sets
 * added/removed (`ExerciseWeight.setReps`) and rest per set
 * (`ExerciseWeight.rests`). The plan itself is never changed.
 */

/** Consecutive equal reps become one scheme: [12, 12, 10] -> 2x12 + 1x10. */
const compressReps = (reps: string[]): RepScheme[] => {
  const schemes: RepScheme[] = [];
  reps.forEach(r => {
    const last = schemes[schemes.length - 1];
    if (last && last.reps === r) {
      last.sets = String(Number(last.sets) + 1);
    } else {
      schemes.push({ sets: '1', reps: r });
    }
  });
  return schemes;
};

/** The exercise as this session sees it (plan + sets added/removed). */
export const applySetOverride = (
  exercise: Exercise,
  weight: ExerciseWeight | undefined,
): Exercise => {
  const setReps = weight?.setReps;
  if (!setReps || setReps.length === 0) {
    return exercise;
  }
  const schemes = compressReps(setReps);
  if (schemes.length === 1) {
    return {
      ...exercise,
      fixedReps: true,
      sets: schemes[0].sets,
      reps: schemes[0].reps,
      repSchemes: undefined,
    };
  }
  return {
    ...exercise,
    fixedReps: false,
    sets: schemes[0].sets,
    reps: schemes[0].reps,
    repSchemes: schemes,
  };
};

const toSeconds = (value: string | undefined): number => parseInt(value ?? '', 10) || 0;

/**
 * Rest after a set of the group, in seconds (0 = none). The first exercise
 * that has the set decides (the modal keeps a pair's rests in sync).
 * `defaultRestOf` gives the exercise default ('' = none).
 */
export const getSetRest = (
  group: ExerciseGroup,
  weights: Record<string, ExerciseWeight>,
  setIndex: number,
  defaultRestOf: (exercise: Exercise) => string,
): number => {
  const exercise = exercisesWithSet(group, setIndex)[0];
  if (!exercise) {
    return 0;
  }
  const rests = weights[exercise.id]?.rests;
  if (rests && setIndex < rests.length) {
    return toSeconds(rests[setIndex]);
  }
  return toSeconds(defaultRestOf(exercise));
};

/**
 * Completed set indexes after the set list was edited. `sources[i]` is the
 * old index of new set i (null = set added in the modal).
 */
export const remapCompletedSets = (
  completed: number[],
  sources: (number | null)[],
): number[] =>
  sources.reduce<number[]>((acc, source, i) => {
    if (source !== null && completed.includes(source)) {
      acc.push(i);
    }
    return acc;
  }, []);

/**
 * Exercises of a group as the weight modal needs them: reps of the plan,
 * reps of this session and the default rest.
 */
export const toWeightModalExercises = (
  group: ExerciseGroup,
  planExercises: Exercise[],
  defaultRestOf: (exercise: Exercise) => string,
): WeightModalExercise[] =>
  group.exercises.map(ex => {
    const plan = planExercises.find(p => p.id === ex.id) ?? ex;
    return {
      id: ex.id,
      name: ex.name,
      planReps: buildSetList(plan).map(s => s.reps),
      currentReps: buildSetList(ex).map(s => s.reps),
      defaultRest: defaultRestOf(ex),
    };
  });
