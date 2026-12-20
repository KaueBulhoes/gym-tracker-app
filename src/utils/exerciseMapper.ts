import { MUSCLE_GROUP_ORDER } from '../constants/muscleGroups';
import type { CatalogExerciseRow } from '../types/database';
import type {
  CatalogExercise,
  EquipmentCategory,
  ExerciseKind,
  MuscleGroup,
} from '../types/exercise';

const EQUIPMENT_CATEGORIES: EquipmentCategory[] = ['machine', 'free_weight', 'bodyweight', 'functional'];
const EXERCISE_KINDS: ExerciseKind[] = ['compound', 'isolation'];

const isMuscleGroup = (value: string): value is MuscleGroup =>
  (MUSCLE_GROUP_ORDER as string[]).includes(value);

const isEquipmentCategory = (value: string): value is EquipmentCategory =>
  (EQUIPMENT_CATEGORIES as string[]).includes(value);

const isExerciseKind = (value: string): value is ExerciseKind =>
  (EXERCISE_KINDS as string[]).includes(value);

// Retorna null quando a linha tem valores fora das taxonomias conhecidas
// (o banco já tem CHECK constraints, então isso só acontece se o schema mudar).
export const rowToCatalogExercise = (row: CatalogExerciseRow): CatalogExercise | null => {
  if (
    !isMuscleGroup(row.muscle_group) ||
    !isEquipmentCategory(row.equipment_category) ||
    !isExerciseKind(row.exercise_kind)
  ) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    targetMuscle: row.target_muscle,
    secondaryMuscles: row.secondary_muscles ?? [],
    equipment: row.equipment,
    equipmentCategory: row.equipment_category,
    exerciseKind: row.exercise_kind,
    mediaUrl: row.media_url,
    sourceUrl: row.source_url,
    preparation: row.preparation ?? [],
    execution: row.execution ?? [],
    tips: row.tips ?? [],
  };
};
