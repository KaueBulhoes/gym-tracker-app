import type { ExerciseWeight, WorkoutSession } from '../types/workout';
import { MAX_EXERCISE_NOTE_LENGTH, normalizeNote } from './exerciseNote';

export type WeightModalExercise = {
  id: string;
  name: string;
  totalSets: number;
};

export type WeightInputsState = {
  inputs: Record<string, string[]>;
  different: Record<string, boolean>;
  /** One free-text note per exercise ('' = no note). */
  notes: Record<string, string>;
};

export const numericOnly = (text: string): string => text.replace(/[^0-9.,]/g, '');

/** Copies the stored weights and notes into local (editable) input state. */
export const buildWeightInputs = (
  exercises: WeightModalExercise[],
  existingWeights: Record<string, ExerciseWeight>,
): WeightInputsState => {
  const inputs: Record<string, string[]> = {};
  const different: Record<string, boolean> = {};
  const notes: Record<string, string> = {};

  exercises.forEach(ex => {
    const existing = existingWeights[ex.id];
    notes[ex.id] = existing?.note ?? '';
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

/** Returns a new state with the note of one exercise replaced. */
export const updateExerciseNote = (
  state: WeightInputsState,
  exerciseId: string,
  text: string,
): WeightInputsState => ({
  ...state,
  notes: { ...state.notes, [exerciseId]: text.slice(0, MAX_EXERCISE_NOTE_LENGTH) },
});

export const toExerciseWeights = (
  exercises: WeightModalExercise[],
  state: WeightInputsState,
): ExerciseWeight[] =>
  exercises.map(ex => {
    const uniform = !(state.different[ex.id] ?? false);
    const inputs = state.inputs[ex.id] ?? [];
    const note = normalizeNote(state.notes[ex.id]);
    return {
      exerciseId: ex.id,
      exerciseName: ex.name,
      uniform,
      weights: uniform ? [inputs[0] ?? ''] : [...inputs],
      ...(note ? { note } : {}),
    };
  });

/**
 * Weights (and note) to pre-fill a new active workout from the last session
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
        ...(prev.note ? { note: prev.note } : {}),
      });
    }
  }
  return initial;
};
