import type { ExerciseWeight } from '../types/workout';

export type WeightModalExercise = {
  id: string;
  name: string;
  totalSets: number;
};

export type WeightInputsState = {
  inputs: Record<string, string[]>;
  different: Record<string, boolean>;
};

export const numericOnly = (text: string): string => text.replace(/[^0-9.,]/g, '');

/** Copies the stored weights into local (editable) input state. */
export const buildWeightInputs = (
  exercises: WeightModalExercise[],
  existingWeights: Record<string, ExerciseWeight>,
): WeightInputsState => {
  const inputs: Record<string, string[]> = {};
  const different: Record<string, boolean> = {};

  exercises.forEach(ex => {
    const existing = existingWeights[ex.id];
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

  return { inputs, different };
};

export const toExerciseWeights = (
  exercises: WeightModalExercise[],
  state: WeightInputsState,
): ExerciseWeight[] =>
  exercises.map(ex => {
    const uniform = !(state.different[ex.id] ?? false);
    const inputs = state.inputs[ex.id] ?? [];
    return {
      exerciseId: ex.id,
      exerciseName: ex.name,
      uniform,
      weights: uniform ? [inputs[0] ?? ''] : [...inputs],
    };
  });
