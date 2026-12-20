import { create } from 'zustand';
import { exerciseService } from '../services/exerciseService';
import { AppError } from '../types/errors';
import type { CatalogExercise } from '../types/exercise';

interface ExerciseState {
  catalog: CatalogExercise[];
  isCatalogLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  // Carrega o catálogo uma vez por sessão; `force` recarrega do Supabase.
  loadCatalog: (force?: boolean) => Promise<void>;
  reset: () => void;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  catalog: [],
  isCatalogLoaded: false,
  isLoading: false,
  error: null,

  loadCatalog: async (force = false) => {
    const { isCatalogLoaded, isLoading } = get();
    if (isLoading || (isCatalogLoaded && !force)) { return; }

    try {
      set({ isLoading: true, error: null });
      const catalog = await exerciseService.listCatalog();
      set({ catalog, isCatalogLoaded: true, isLoading: false });
    } catch (err) {
      const message = err instanceof AppError ? err.message : 'Erro ao carregar exercícios';
      set({ error: message, isLoading: false });
    }
  },

  reset: () => set({ catalog: [], isCatalogLoaded: false, isLoading: false, error: null }),
}));
