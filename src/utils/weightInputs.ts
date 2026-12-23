import type { ExerciseWeight, WorkoutSession } from '../types/workout';

export type WeightModalExercise = {
  id: string;
  name: string;
  totalSets: number;
};

export type WeightInputsState = {
  inputs: Record<string, string[]>;
  different: Record<string, boolean>;
  /** One note per set, per exercise ('' = no note). */
  notes: Record<string, string[]>;
};

export const MAX_SET_NOTE_LENGTH = 120;

export const numericOnly = (text: string): string => text.replace(/[^0-9.,]/g, '');

/** Pads (with '') or cuts a per-set list to exactly `length` items. */
const fitToSets = (values: string[] | undefined, length: number): string[] => {
  const source = values ?? [];
  return Array.from({ length }, (_, i) => source[i] ?? '');
};

/** True when at least one set has a non-blank note. */
export const hasAnyNote = (notes: string[] | undefined): boolean =>
  (notes ?? []).some(note => note.trim().length > 0);

/** Copies the stored weights and notes into local (editable) input state. */
export const buildWeightInputs = (
  exercises: WeightModalExercise[],
  existingWeights: Record<string, ExerciseWeight>,
): WeightInputsState => {
  const inputs: Record<string, string[]> = {};
  const different: Record<string, boolean> = {};
  const notes: Record<string, string[]> = {};

  exercises.forEach(ex => {
    const existing = existingWeights[ex.id];
    notes[ex.id] = fitToSets(existing?.notes, ex.totalSets);
    if (existing) {
      different[ex.id] = !existing.uniform;
      inputs[ex.id] = existing.uniform
        ? Array(ex.totalSets).fill(existing.weights[0] ?? '')
        : existing.weights.concat(
            Array(Math.max(0, ex.totalSets - existing.weights.length)).fill(''),
          );
    } else {
      different[ex.id] = false;
      inputs[ex.id] = Array(ex.totalSets).fill('');
    }
  });

  return { inputs, different, notes };
};

/** Returns a new state with the note of one set replaced. */
export const updateSetNote = (
  state: WeightInputsState,
  exerciseId: string,
  setIndex: number,
  text: string,
): WeightInputsState => {
  const current = state.notes[exerciseId] ?? [];
  const next = [...current];
  while (next.length <= setIndex) {
    next.push('');
  }
  next[setIndex] = text.slice(0, MAX_SET_NOTE_LENGTH);
  return { ...state, notes: { ...state.notes, [exerciseId]: next } };
};

export const toExerciseWeights = (
  exercises: WeightModalExercise[],
  state: WeightInputsState,
): ExerciseWeight[] =>
  exercises.map(ex => {
    const uniform = !(state.different[ex.id] ?? false);
    const inputs = state.inputs[ex.id] ?? [];
    const notes = fitToSets(state.notes[ex.id], ex.totalSets).map(n => n.trim());
    return {
      exerciseId: ex.id,
      exerciseName: ex.name,
      uniform,
      weights: uniform ? [inputs[0] ?? ''] : [...inputs],
      ...(hasAnyNote(notes) ? { notes } : {}),
    };
  });

/**
 * Weights (and notes) to pre-fill a new active workout from the last session
 * of the same plan+day, matched by exercise name.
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
        notes: prev.notes,
      });
    }
  }
  return initial;
};
