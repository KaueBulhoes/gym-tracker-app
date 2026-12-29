import type { ExerciseWeight, WorkoutSession } from '../types/workout';
import { MAX_EXERCISE_NOTE_LENGTH, normalizeNote } from './exerciseNote';

export type WeightModalExercise = {
  id: string;
  name: string;
  /** Reps of each set as the plan defines them. */
  planReps: string[];
  /** Reps of each set in this session (plan + sets added/removed). */
  currentReps: string[];
  /** Rest (s) after each set when not customized ('' = none). */
  defaultRest: string;
};

/** One row of the modal grid (Série / Carga / Descanso). */
export type SetRowInput = {
  key: string;
  /** Index of this set before the edit; null = added in the modal. */
  sourceIndex: number | null;
  reps: string;
  weight: string;
  rest: string;
};

export type WeightInputsState = {
  rows: Record<string, SetRowInput[]>;
  /**
   * "Séries diferentes" per exercise. Off = every set copies the weight and
   * rest of set 1 (only set 1 is editable in the modal).
   */
  different: Record<string, boolean>;
  /** One free-text note per exercise ('' = no note). */
  notes: Record<string, string>;
};

export const numericOnly = (text: string): string => text.replace(/[^0-9.,]/g, '');
export const digitsOnly = (text: string): string => text.replace(/[^0-9]/g, '');

let rowCounter = 0;
const newRowKey = (exerciseId: string) => `${exerciseId}-new-${++rowCounter}`;

/** Copies the stored weights, rests and notes into local (editable) input state. */
export const buildWeightInputs = (
  exercises: WeightModalExercise[],
  existingWeights: Record<string, ExerciseWeight>,
): WeightInputsState => {
  const rows: Record<string, SetRowInput[]> = {};
  const different: Record<string, boolean> = {};
  const notes: Record<string, string> = {};

  exercises.forEach(ex => {
    const existing = existingWeights[ex.id];
    notes[ex.id] = existing?.note ?? '';
    rows[ex.id] = ex.currentReps.map((reps, i) => {
      let weight = '';
      if (existing) {
        weight = (existing.uniform ? existing.weights[0] : existing.weights[i]) ?? '';
      }
      return {
        key: `${ex.id}-${i}`,
        sourceIndex: i,
        reps,
        weight,
        rest: existing?.rests?.[i] ?? ex.defaultRest,
      };
    });
    // Sets differ when weights are per set or rests are not all the same.
    const rests = rows[ex.id].map(r => r.rest);
    const restsDiffer = rests.some(r => r !== rests[0]);
    different[ex.id] = (existing ? !existing.uniform : false) || restsDiffer;
  });

  return { rows, different, notes };
};

const withRows = (
  state: WeightInputsState,
  exerciseId: string,
  rows: SetRowInput[],
): WeightInputsState => ({ ...state, rows: { ...state.rows, [exerciseId]: rows } });

/** Returns a new state with the note of one exercise replaced. */
export const updateExerciseNote = (
  state: WeightInputsState,
  exerciseId: string,
  text: string,
): WeightInputsState => ({
  ...state,
  notes: { ...state.notes, [exerciseId]: text.slice(0, MAX_EXERCISE_NOTE_LENGTH) },
});

/** Toggles "Séries diferentes"; turning it off copies weight and rest of set 1. */
export const setDifferentWeights = (
  state: WeightInputsState,
  exerciseId: string,
  value: boolean,
): WeightInputsState => {
  const rows = state.rows[exerciseId] ?? [];
  const first = rows[0];
  const next =
    value || !first ? rows : rows.map(r => ({ ...r, weight: first.weight, rest: first.rest }));
  return { ...withRows(state, exerciseId, next), different: { ...state.different, [exerciseId]: value } };
};

/** With uniform weights, typing in any row changes every row. */
export const updateRowWeight = (
  state: WeightInputsState,
  exerciseId: string,
  index: number,
  text: string,
): WeightInputsState => {
  const cleaned = numericOnly(text);
  const uniform = !(state.different[exerciseId] ?? false);
  const rows = (state.rows[exerciseId] ?? []).map((r, i) =>
    uniform || i === index ? { ...r, weight: cleaned } : r,
  );
  return withRows(state, exerciseId, rows);
};

/**
 * Rest of a set. With equal sets it changes every set of the exercise. In a
 * pair, the same sets of the other exercise change too (one rest per pair).
 */
export const updateRowRest = (
  state: WeightInputsState,
  exerciseId: string,
  index: number,
  text: string,
): WeightInputsState => {
  const cleaned = digitsOnly(text);
  const uniform = !(state.different[exerciseId] ?? false);
  const changes = (i: number) => uniform || i === index;
  const rows: Record<string, SetRowInput[]> = {};
  Object.entries(state.rows).forEach(([id, list]) => {
    rows[id] = list.map((r, i) => (changes(i) ? { ...r, rest: cleaned } : r));
  });
  return { ...state, rows };
};

/** "+ Adicionar Série": copies reps, weight and rest of the last set. */
export const addSetRow = (
  state: WeightInputsState,
  exercise: WeightModalExercise,
): WeightInputsState => {
  const rows = state.rows[exercise.id] ?? [];
  const last = rows[rows.length - 1];
  const row: SetRowInput = {
    key: newRowKey(exercise.id),
    sourceIndex: null,
    reps: last?.reps ?? exercise.planReps[exercise.planReps.length - 1] ?? '',
    weight: last?.weight ?? '',
    rest: last?.rest ?? exercise.defaultRest,
  };
  return withRows(state, exercise.id, [...rows, row]);
};

/** Removes a set; the last remaining set cannot be removed. */
export const removeSetRow = (
  state: WeightInputsState,
  exerciseId: string,
  index: number,
): WeightInputsState => {
  const rows = state.rows[exerciseId] ?? [];
  if (rows.length <= 1) {
    return state;
  }
  return withRows(state, exerciseId, rows.filter((_, i) => i !== index));
};

const sameList = (a: string[], b: string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

export const toExerciseWeights = (
  exercises: WeightModalExercise[],
  state: WeightInputsState,
): ExerciseWeight[] =>
  exercises.map(ex => {
    const uniform = !(state.different[ex.id] ?? false);
    const rows = state.rows[ex.id] ?? [];
    const note = normalizeNote(state.notes[ex.id]);
    const reps = rows.map(r => r.reps);
    const rests = rows.map(r => r.rest);
    const customReps = !sameList(reps, ex.planReps);
    const customRests = rests.some(r => r !== ex.defaultRest);
    return {
      exerciseId: ex.id,
      exerciseName: ex.name,
      uniform,
      weights: uniform ? [rows[0]?.weight ?? ''] : rows.map(r => r.weight),
      ...(note ? { note } : {}),
      ...(customReps ? { setReps: reps } : {}),
      ...(customRests ? { rests } : {}),
    };
  });

/** Old index of each saved set, per exercise (null = added in the modal). */
export const toSetSources = (
  exercises: WeightModalExercise[],
  state: WeightInputsState,
): Record<string, (number | null)[]> => {
  const sources: Record<string, (number | null)[]> = {};
  exercises.forEach(ex => {
    sources[ex.id] = (state.rows[ex.id] ?? []).map(r => r.sourceIndex);
  });
  return sources;
};

/**
 * Weights (and note, sets, rests) to pre-fill a new active workout from the
 * last session of the same plan+day, matched by exercise name.
 */
export const buildInitialWeights = (
  lastSession: WorkoutSession | undefined,
  exercises: { id: string; name: string }[],
): ExerciseWeight[] => {
  if (!lastSession) {
    return [];
  }
  const initial: ExerciseWeight[] = [];
  for (const exercise of exercises) {
    const prev = lastSession.exerciseWeights.find(w => w.exerciseName === exercise.name);
    if (prev) {
      initial.push({
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        uniform: prev.uniform,
        weights: prev.weights,
        ...(prev.note ? { note: prev.note } : {}),
        ...(prev.setReps?.length ? { setReps: prev.setReps } : {}),
        ...(prev.rests?.length ? { rests: prev.rests } : {}),
      });
    }
  }
  return initial;
};
