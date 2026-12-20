import type { EquipmentCategory, ExerciseKind, MuscleGroup } from '../types/exercise';

// Ordem de exibição dos grupos musculares no app.
export const MUSCLE_GROUP_ORDER: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'quadriceps',
  'hamstrings',
  'glutes',
  'calves',
  'core',
];

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  chest: 'Peito',
  back: 'Costas',
  shoulders: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  quadriceps: 'Pernas (Quadríceps)',
  hamstrings: 'Pernas (Posterior)',
  glutes: 'Glúteos',
  calves: 'Panturrilha',
  core: 'Abdômen',
};

export const EQUIPMENT_CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  machine: 'Máquina',
  free_weight: 'Peso livre',
  bodyweight: 'Peso corporal',
  functional: 'Funcional',
};

export const EXERCISE_KIND_LABELS: Record<ExerciseKind, string> = {
  compound: 'Composto',
  isolation: 'Isolado',
};
