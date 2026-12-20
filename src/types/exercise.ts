export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export type EquipmentCategory = 'machine' | 'free_weight' | 'bodyweight' | 'functional';

export type ExerciseKind = 'compound' | 'isolation';

// Exercício do catálogo global (tabela `exercises`).
// Não confundir com `Exercise` (types/workout.ts), que é o exercício dentro de um plano.
export type CatalogExercise = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  targetMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  equipmentCategory: EquipmentCategory;
  exerciseKind: ExerciseKind;
  mediaUrl: string | null;
  sourceUrl: string | null;
  // Instruções em PT-BR, um passo por item. Vazias quando não há instrução.
  preparation: string[];
  execution: string[];
  tips: string[];
};
