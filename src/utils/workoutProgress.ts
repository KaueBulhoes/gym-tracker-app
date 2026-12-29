import type { Exercise, ExerciseWeight } from '../types/workout';
import { buildSetList, getWeightForSet } from './exerciseGroups';

export type WorkoutProgress = {
  /** Σ weight × reps of the completed sets, in kg. */
  volumeKg: number;
  completedSets: number;
  totalSets: number;
};

/** "22,5" / "22.5" → 22.5; anything else → 0. */
const parseWeight = (raw: string | null): number => {
  if (!raw) {
    return 0;
  }
  const value = parseFloat(raw.replace(',', '.'));
  return isNaN(value) || value < 0 ? 0 : value;
};

/** First number of the reps text ("12" → 12, "8-10" → 8, "falha" → 0). */
const parseReps = (reps: string): number => {
  const match = reps.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

/** Volume and set counters of the active workout (session set overrides applied). */
export const computeWorkoutProgress = (
  exercises: Exercise[],
  completedSets: Record<string, number[]>,
  weights: Record<string, ExerciseWeight>,
): WorkoutProgress => {
  let volumeKg = 0;
  let completed = 0;
  let total = 0;

  for (const exercise of exercises) {
    const sets = buildSetList(exercise);
    total += sets.length;
    const done = new Set(completedSets[exercise.id] ?? []);
    for (const set of sets) {
      if (!done.has(set.index)) {
        continue;
      }
      completed += 1;
      volumeKg +=
        parseWeight(getWeightForSet(weights[exercise.id], set.index)) * parseReps(set.reps);
    }
  }

  return { volumeKg, completedSets: completed, totalSets: total };
};

/** 1250.5 → "1.251 kg" (rounded, pt-BR thousands separator). */
export const formatVolume = (volumeKg: number): string => {
  const rounded = Math.round(volumeKg).toString();
  return `${rounded.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} kg`;
};
