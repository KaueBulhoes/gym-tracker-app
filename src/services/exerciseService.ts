import type { CatalogExerciseRow } from '../types/database';
import type { CatalogExercise } from '../types/exercise';
import { rowToCatalogExercise } from '../utils/exerciseMapper';
import { mapDatabaseError } from '../utils/errorMapper';
import { supabase } from './supabase';

export const exerciseService = {
  // Lista todo o catálogo global de exercícios, ordenado por nome.
  async listCatalog(): Promise<CatalogExercise[]> {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      throw mapDatabaseError(error);
    }

    const rows = (data ?? []) as CatalogExerciseRow[];
    const exercises: CatalogExercise[] = [];
    for (const row of rows) {
      const exercise = rowToCatalogExercise(row);
      if (exercise) {
        exercises.push(exercise);
      } else {
        console.warn('[exerciseService] Exercício com taxonomia desconhecida ignorado:', row.id);
      }
    }
    return exercises;
  },
};
