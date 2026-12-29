import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type {
  ActiveWorkout,
  ExerciseWeight,
  WorkoutDay,
  WorkoutPlan,
  WorkoutSession,
} from '../types/workout';
import { AppError } from '../types/errors';
import { workoutService } from '../services/workoutService';
import {
  finishExerciseProgress,
  resetExerciseProgress,
  type ActiveTimingPatch,
  type ProgressGroup,
} from '../utils/activeExercise';
import {
  accumulateRunningSegment,
  buildRest,
  normalizeStoredActiveWorkout,
} from '../utils/workoutTimer';
import { normalizeNote } from '../utils/exerciseNote';
import { remapCompletedSets } from '../utils/setOverrides';

const ACTIVE_WORKOUT_STORAGE_KEY = '@gymtracker:active-workout';

const saveActiveWorkout = async (activeWorkout: ActiveWorkout | null) => {
  if (!activeWorkout) {
    await AsyncStorage.removeItem(ACTIVE_WORKOUT_STORAGE_KEY);
    return;
  }

  await AsyncStorage.setItem(
    ACTIVE_WORKOUT_STORAGE_KEY,
    JSON.stringify(activeWorkout),
  );
};

interface LastCompleted {
  planId: string;
  dayName: string;
}

interface WorkoutState {
  plans: WorkoutPlan[];
  draft: WorkoutPlan | null;
  lastCompleted: LastCompleted | null;
  sessions: WorkoutSession[];
  activeWorkout: ActiveWorkout | null;
  isLoading: boolean;
  /** True after the first loadPlans/loadSessions attempt finished (success or error). */
  isPlansLoaded: boolean;
  isSessionsLoaded: boolean;
  /** True once hydrateActiveWorkout finished reading AsyncStorage (any outcome). */
  isActiveWorkoutHydrated: boolean;
  error: string | null;

  editingPlanId: string | null;

  // Async (Supabase)
  loadPlans: () => Promise<void>;
  loadSessions: () => Promise<void>;
  saveDraft: () => Promise<boolean>;
  saveEditDraft: () => Promise<boolean>;
  deletePlan: (planId: string) => Promise<void>;
  finishWorkout: (session: WorkoutSession) => Promise<boolean>;
  hydrateActiveWorkout: () => Promise<void>;
  ensureActiveWorkout: (planId: string, dayName: string) => void;
  toggleActiveSet: (
    exerciseId: string,
    setIndex: number,
    totalSets: number,
  ) => boolean;
  /** F4: marks the missing sets of the active group and records its time. No-op if not active. */
  finishActiveExercise: (group: ProgressGroup) => void;
  /** F4: unchecks the active group's sets and discards its time (keeps weights/note). */
  resetActiveExercise: (group: ProgressGroup) => void;
  /**
   * Saves weights, note, sets and rests of one exercise (weight modal).
   * `setSources[i]` is the old index of set i (null = added); when given,
   * the checked sets follow their set after sets are added/removed.
   */
  setActiveExerciseWeight: (
    weight: ExerciseWeight,
    setSources?: (number | null)[],
  ) => void;
  pauseActiveWorkout: () => void;
  resumeActiveWorkout: () => void;
  startActiveRest: (seconds: number) => void;
  clearActiveRest: () => void;
  setActiveRestMinimized: (minimized: boolean) => void;
  cancelActiveWorkout: () => void;
  setActivePlan: (planId: string) => Promise<void>;
  renewPlan: (planId: string, days: number) => Promise<void>;
  dismissExpiry: (planId: string) => Promise<void>;
  updateExerciseTiming: (updater: (current: ActiveWorkout) => ActiveTimingPatch) => void;

  // Sync (local only)
  startDraft: (
    dayNames: string[],
    name: string,
    durationDays?: number | null,
  ) => void;
  loadDraftFromPlan: (plan: WorkoutPlan) => void;
  updateDraftDuration: (days: number | null) => void;
  updateDraftDay: (
    dayName: string,
    updater: (day: WorkoutDay) => WorkoutDay,
  ) => void;
  discardDraft: () => void;
  startLastWorkout: () => void;
  clearError: () => void;
  reset: () => void;
}

const createEmptyDay = (name: string): WorkoutDay => ({
  name,
  description: null,
  exercises: [],
  defaultRest: false,
  defaultRestSeconds: '',
});

export const useWorkoutStore = create<WorkoutState>((set, get) => {
  return {
    plans: [],
    draft: null,
    editingPlanId: null,
    lastCompleted: null,
    sessions: [],
    activeWorkout: null,
    isLoading: false,
    isPlansLoaded: false,
    isSessionsLoaded: false,
    isActiveWorkoutHydrated: false,
    error: null,

    loadPlans: async () => {
      try {
        set({ isLoading: true, error: null });
        const plans = await workoutService.getPlans();
        set({ plans, isLoading: false, isPlansLoaded: true });
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao carregar planos';
        set({ error: message, isLoading: false, isPlansLoaded: true });
      }
    },

    loadSessions: async () => {
      try {
        const sessions = await workoutService.getSessions();
        // lastCompleted drives "next workout" and "last workout" on Home. It
        // must come from the saved sessions (newest first), otherwise it is
        // lost on every app restart and on other devices.
        const latest = sessions[0];
        set({
          sessions,
          isSessionsLoaded: true,
          lastCompleted: latest
            ? { planId: latest.planId, dayName: latest.dayName }
            : null,
        });
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao carregar sessões';
        set({ error: message, isSessionsLoaded: true });
      }
    },

    startDraft: (dayNames, name, durationDays = null) => {
      set({
        draft: {
          id: String(Date.now()),
          name,
          isActive: true,
          finishedAt: null,
          durationDays: durationDays ?? null,
          expiresAt: null,
          expiryDismissed: false,
          days: dayNames.map(createEmptyDay),
          createdAt: new Date().toISOString(),
        },
        editingPlanId: null,
      });
    },

    loadDraftFromPlan: plan => {
      set({ draft: { ...plan }, editingPlanId: plan.id });
    },

    updateDraftDuration: days => {
      set(state => {
        if (!state.draft) {
          return state;
        }
        return { draft: { ...state.draft, durationDays: days } };
      });
    },

    updateDraftDay: (dayName, updater) => {
      set(state => {
        if (!state.draft) {
          return state;
        }
        return {
          draft: {
            ...state.draft,
            days: state.draft.days.map(d =>
              d.name === dayName ? updater(d) : d,
            ),
          },
        };
      });
    },

    saveDraft: async () => {
      const { draft } = get();
      if (!draft) {
        return false;
      }

      try {
        set({ isLoading: true, error: null });
        const savedPlan = await workoutService.savePlan(draft);
        set(state => ({
          plans: state.plans
            .map(p =>
              p.isActive
                ? {
                    ...p,
                    isActive: false,
                    finishedAt: new Date().toISOString(),
                  }
                : p,
            )
            .concat(savedPlan),
          draft: null,
          editingPlanId: null,
          isLoading: false,
        }));
        return true;
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao salvar plano';
        set({ error: message, isLoading: false });
        return false;
      }
    },

    saveEditDraft: async () => {
      const { draft, editingPlanId } = get();
      if (!draft || !editingPlanId) {
        return false;
      }

      try {
        set({ isLoading: true, error: null });
        const updatedPlan = await workoutService.updatePlan(
          editingPlanId,
          draft,
        );
        set(state => ({
          plans: state.plans.map(p =>
            p.id === editingPlanId ? updatedPlan : p,
          ),
          draft: null,
          editingPlanId: null,
          isLoading: false,
        }));
        return true;
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao atualizar plano';
        set({ error: message, isLoading: false });
        return false;
      }
    },

    deletePlan: async planId => {
      try {
        set({ isLoading: true, error: null });
        await workoutService.deletePlan(planId);
        set(state => ({
          plans: state.plans.filter(p => p.id !== planId),
          isLoading: false,
        }));
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao excluir plano';
        set({ error: message, isLoading: false });
      }
    },

    discardDraft: () => {
      set({ draft: null, editingPlanId: null });
    },

    finishWorkout: async session => {
      try {
        set({ isLoading: true, error: null });
        const savedSession = await workoutService.saveSession(session);
        await saveActiveWorkout(null);
        set(state => ({
          sessions: [savedSession, ...state.sessions],
          lastCompleted: {
            planId: savedSession.planId,
            dayName: savedSession.dayName,
          },
          activeWorkout: null,
          isLoading: false,
        }));
        return true;
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao salvar treino';
        set({ error: message, isLoading: false });
        return false;
      }
    },

    hydrateActiveWorkout: async () => {
      try {
        const raw = await AsyncStorage.getItem(ACTIVE_WORKOUT_STORAGE_KEY);
        if (!raw) {
          set({ activeWorkout: null, isActiveWorkoutHydrated: true });
          return;
        }

        const parsed = normalizeStoredActiveWorkout(JSON.parse(raw), Date.now());
        set({ activeWorkout: parsed, isActiveWorkoutHydrated: true });
        if (parsed) {
          // Persist the migrated shape so legacy payloads are converted once.
          saveActiveWorkout(parsed).catch(() => undefined);
        }
      } catch {
        set({ activeWorkout: null, isActiveWorkoutHydrated: true });
      }
    },

    ensureActiveWorkout: (planId, dayName) => {
      const { activeWorkout } = get();
      if (activeWorkout) {
        return;
      }

      const nowIso = new Date().toISOString();
      const created: ActiveWorkout = {
        planId,
        dayName,
        startedAt: nowIso,
        accumulatedSeconds: 0,
        resumedAt: nowIso,
        rest: null,
        isPaused: false,
        completedSets: {},
        exerciseWeights: {},
        activeGroupId: null,
      };

      set({ activeWorkout: created });
      saveActiveWorkout(created).catch(() => undefined);
    },

    toggleActiveSet: (exerciseId, setIndex, _totalSets) => {
      let completed = false;

      set(state => {
        const current = state.activeWorkout;
        if (!current) {
          return state;
        }

        const doneSets = new Set(current.completedSets[exerciseId] ?? []);
        if (doneSets.has(setIndex)) {
          doneSets.delete(setIndex);
        } else {
          doneSets.add(setIndex);
          completed = true;
        }

        const ordered = Array.from(doneSets).sort((a, b) => a - b);
        const nextCompleted = {
          ...current.completedSets,
          [exerciseId]: ordered,
        };
        const next: ActiveWorkout = {
          ...current,
          completedSets: nextCompleted,
        };

        saveActiveWorkout(next).catch(() => undefined);
        return { activeWorkout: next };
      });

      return completed;
    },

    finishActiveExercise: group => {
      get().updateExerciseTiming(current =>
        current.activeGroupId === group.id
          ? finishExerciseProgress(current, group, Date.now())
          : {},
      );
    },

    resetActiveExercise: group => {
      get().updateExerciseTiming(current =>
        current.activeGroupId === group.id ? resetExerciseProgress(current, group) : {},
      );
    },

    setActiveExerciseWeight: (weight, setSources) => {
      set(state => {
        const current = state.activeWorkout;
        if (!current) {
          return state;
        }

        const { note, ...rest } = weight;
        const normalized = normalizeNote(note);
        const nextWeights: Record<string, ExerciseWeight> = {
          ...current.exerciseWeights,
          [weight.exerciseId]: { ...rest, ...(normalized ? { note: normalized } : {}) },
        };

        const completedSets = setSources
          ? {
              ...current.completedSets,
              [weight.exerciseId]: remapCompletedSets(
                current.completedSets[weight.exerciseId] ?? [],
                setSources,
              ),
            }
          : current.completedSets;

        const next: ActiveWorkout = {
          ...current,
          completedSets,
          exerciseWeights: nextWeights,
        };

        saveActiveWorkout(next).catch(() => undefined);
        return { activeWorkout: next };
      });
    },

    pauseActiveWorkout: () => {
      const { activeWorkout } = get();
      if (!activeWorkout) {
        return;
      }

      if (activeWorkout.isPaused) {
        return;
      }

      const next: ActiveWorkout = {
        ...activeWorkout,
        accumulatedSeconds: accumulateRunningSegment(activeWorkout, Date.now()),
        resumedAt: null,
        isPaused: true,
      };
      set({ activeWorkout: next });
      saveActiveWorkout(next).catch(() => undefined);
    },

    resumeActiveWorkout: () => {
      const { activeWorkout } = get();
      if (!activeWorkout) {
        return;
      }

      if (!activeWorkout.isPaused) {
        return;
      }

      const next: ActiveWorkout = {
        ...activeWorkout,
        resumedAt: new Date().toISOString(),
        isPaused: false,
      };
      set({ activeWorkout: next });
      saveActiveWorkout(next).catch(() => undefined);
    },

    startActiveRest: seconds => {
      const { activeWorkout } = get();
      if (!activeWorkout || seconds <= 0) {
        return;
      }

      const next: ActiveWorkout = {
        ...activeWorkout,
        rest: buildRest(seconds, Date.now()),
      };
      set({ activeWorkout: next });
      saveActiveWorkout(next).catch(() => undefined);
    },

    clearActiveRest: () => {
      const { activeWorkout } = get();
      if (!activeWorkout || !activeWorkout.rest) {
        return;
      }

      const next: ActiveWorkout = { ...activeWorkout, rest: null };
      set({ activeWorkout: next });
      saveActiveWorkout(next).catch(() => undefined);
    },

    setActiveRestMinimized: minimized => {
      const { activeWorkout } = get();
      if (!activeWorkout || !activeWorkout.rest) {
        return;
      }
      if (activeWorkout.rest.minimized === minimized) {
        return;
      }

      const next: ActiveWorkout = {
        ...activeWorkout,
        rest: { ...activeWorkout.rest, minimized },
      };
      set({ activeWorkout: next });
      saveActiveWorkout(next).catch(() => undefined);
    },

    cancelActiveWorkout: () => {
      set({ activeWorkout: null });
      saveActiveWorkout(null).catch(() => undefined);
    },

    setActivePlan: async planId => {
      try {
        set({ isLoading: true, error: null });
        const plans = await workoutService.setActivePlan(planId);
        set({ plans, isLoading: false });
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao ativar plano';
        set({ error: message, isLoading: false });
      }
    },

    renewPlan: async (planId, days) => {
      try {
        set({ isLoading: true, error: null });
        await workoutService.renewPlan(planId, days);
        const expiresAt = new Date(
          Date.now() + days * 24 * 60 * 60 * 1000,
        ).toISOString();
        set(state => ({
          plans: state.plans.map(p =>
            p.id === planId
              ? { ...p, durationDays: days, expiresAt, expiryDismissed: false }
              : p,
          ),
          isLoading: false,
        }));
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao renovar ficha';
        set({ error: message, isLoading: false });
      }
    },

    dismissExpiry: async planId => {
      try {
        await workoutService.dismissExpiry(planId);
        set(state => ({
          plans: state.plans.map(p =>
            p.id === planId ? { ...p, expiryDismissed: true } : p,
          ),
        }));
      } catch (err) {
        const message =
          err instanceof AppError ? err.message : 'Erro ao dispensar aviso';
        set({ error: message });
      }
    },

    updateExerciseTiming: updater => {
      set(state => {
        const current = state.activeWorkout;
        if (!current) {
          return state;
        }

        const patch = updater(current);
        if (Object.keys(patch).length === 0) {
          return state;
        }
        const next: ActiveWorkout = { ...current, ...patch };
        saveActiveWorkout(next).catch(() => undefined);
        return { activeWorkout: next };
      });
    },

    startLastWorkout: () => {
      set(state => {
        const activePlan = state.plans.find(p => p.isActive);
        if (!activePlan || activePlan.days.length === 0) {
          return state;
        }
        const firstDay = activePlan.days[0];
        return {
          lastCompleted: { planId: activePlan.id, dayName: firstDay.name },
        };
      });
    },

    clearError: () => set({ error: null }),

    reset: () => {
      saveActiveWorkout(null).catch(() => undefined);
      set({
        plans: [],
        draft: null,
        editingPlanId: null,
        lastCompleted: null,
        sessions: [],
        activeWorkout: null,
        isLoading: false,
        isPlansLoaded: false,
        isSessionsLoaded: false,
        isActiveWorkoutHydrated: false,
        error: null,
      });
    },
  };
});
