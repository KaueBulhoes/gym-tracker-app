import type { Exercise, ExerciseWeight, TimedGroup } from '../types/workout';

/**
 * Pure helpers for the active workout accordion. An "exercise group" is one
 * accordion card: a single exercise or a conjugated pair.
 */

export type SetInfo = { index: number; reps: string };

export type ExerciseGroup = {
  id: string;
  isPair: boolean;
  exercises: Exercise[];
};

export type GroupSetRow = { index: number; reps: (string | null)[] };

type CompletedSets = Record<string, number[]>;

export const buildSetList = (exercise: Exercise): SetInfo[] => {
  if (exercise.fixedReps) {
    const count = parseInt(exercise.sets, 10) || 1;
    return Array.from({ length: count }, (_, i) => ({ index: i, reps: exercise.reps }));
  }
  const list: SetInfo[] = [];
  for (const scheme of exercise.repSchemes ?? []) {
    const count = parseInt(scheme.sets, 10) || 1;
    for (let i = 0; i < count; i++) {
      list.push({ index: list.length, reps: scheme.reps });
    }
  }
  return list;
};

export const buildSchemeLabel = (exercise: Exercise): string => {
  if (exercise.fixedReps) {
    return `${exercise.sets}x${exercise.reps}`;
  }
  return (exercise.repSchemes ?? []).map(s => `${s.sets}x${s.reps}`).join(' + ');
};

export const buildGroups = (exercises: Exercise[]): ExerciseGroup[] => {
  const groups: ExerciseGroup[] = [];
  let i = 0;
  while (i < exercises.length) {
    const ex = exercises[i];
    const next = exercises[i + 1];
    if (ex.conjugatedId && next && next.id === ex.conjugatedId) {
      groups.push({ id: ex.id, isPair: true, exercises: [ex, next] });
      i += 2;
    } else {
      groups.push({ id: ex.id, isPair: false, exercises: [ex] });
      i += 1;
    }
  }
  return groups;
};

export const getGroupName = (group: ExerciseGroup): string =>
  group.exercises.map(e => e.name).join(' + ');

export const isGroupCompleted = (
  group: ExerciseGroup,
  completedSets: CompletedSets,
): boolean =>
  group.exercises.every(
    ex => (completedSets[ex.id] ?? []).length >= buildSetList(ex).length,
  );

export const countGroupCompletedSets = (
  group: ExerciseGroup,
  completedSets: CompletedSets,
): number =>
  group.exercises.reduce((sum, ex) => sum + (completedSets[ex.id] ?? []).length, 0);

export const toTimedGroup = (group: ExerciseGroup): TimedGroup => ({
  id: group.id,
  exerciseIds: group.exercises.map(ex => ex.id),
});

/** Exercises of the group that have a set at this index (pairs may differ). */
export const exercisesWithSet = (group: ExerciseGroup, setIndex: number): Exercise[] =>
  group.exercises.filter(ex => setIndex < buildSetList(ex).length);

export const isGroupSetCompleted = (
  group: ExerciseGroup,
  completedSets: CompletedSets,
  setIndex: number,
): boolean => {
  const targets = exercisesWithSet(group, setIndex);
  if (targets.length === 0) {
    return false;
  }
  return targets.every(ex => completedSets[ex.id]?.includes(setIndex) ?? false);
};

export const buildGroupSetList = (group: ExerciseGroup): GroupSetRow[] => {
  const lists = group.exercises.map(buildSetList);
  const maxLen = Math.max(...lists.map(l => l.length), 0);
  const rows: GroupSetRow[] = [];
  for (let i = 0; i < maxLen; i++) {
    rows.push({
      index: i,
      reps: lists.map(l => l[i]?.reps ?? null),
    });
  }
  return rows;
};

/** Number of set rows of the group (the longest exercise of a pair). */
export const countGroupSets = (group: ExerciseGroup): number =>
  Math.max(0, ...group.exercises.map(ex => buildSetList(ex).length));

export const buildGroupSchemeLabel = (group: ExerciseGroup): string => {
  if (!group.isPair) {
    return buildSchemeLabel(group.exercises[0]);
  }
  const [a, b] = group.exercises;
  if (a.fixedReps && b.fixedReps && a.sets === b.sets) {
    return `${a.sets}x ${a.reps} + ${b.reps}`;
  }
  return `${buildSchemeLabel(a)}  ·  ${buildSchemeLabel(b)}`;
};

export const getWeightForSet = (
  weight: ExerciseWeight | undefined,
  setIndex: number,
): string | null => {
  if (!weight) {
    return null;
  }
  if (weight.uniform) {
    return weight.weights[0] || null;
  }
  return weight.weights[setIndex] || null;
};

export const buildGroupWeightLabel = (
  group: ExerciseGroup,
  weights: Record<string, ExerciseWeight>,
  setIndex: number,
): string => {
  const values = group.exercises.map(ex => {
    if (setIndex >= buildSetList(ex).length) {
      return null;
    }
    return getWeightForSet(weights[ex.id], setIndex);
  });
  if (values.every(v => !v)) {
    return '-';
  }
  return `${values.map(v => v ?? '-').join(' + ')} kg`;
};

/** Exercises with their set counts, as the weight modal and bottom actions expect. */
export const toSetCountExercises = (
  group: ExerciseGroup,
): { id: string; name: string; totalSets: number }[] =>
  group.exercises.map(ex => ({ id: ex.id, name: ex.name, totalSets: buildSetList(ex).length }));
