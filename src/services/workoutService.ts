import { AppError } from '../types/errors';
import type { WorkoutPlan, WorkoutSession } from '../types/workout';
import { AbortedError, createStepTimer, raceAbort } from '../utils/abortable';
import {
  dayToRow,
  exerciseTimeToRow,
  exerciseToRow,
  feedbackToRow,
  repSchemeToRow,
  rowToPlan,
  rowToSession,
  sessionToRow,
  weightToRow,
} from '../utils/caseMapper';
import { mapDatabaseError, mapTimeoutError } from '../utils/errorMapper';
import { buildSavedSession } from '../utils/savedSession';
import { buildSessionId } from '../utils/sessionId';
import { supabase } from './supabase';

/** Whole save (auth read + inserts) must finish within this time (B4). */
export const SAVE_SESSION_TIMEOUT_MS = 15000;

/**
 * Reads the user id from the local auth session (no round trip to the Auth
 * server, unlike getUser()). supabase-js still refreshes an expired token
 * here. Safe on the client: RLS rejects any row whose user_id is not
 * auth.uid() of the JWT sent with the request (see docs/api/workout-service.md).
 */
const getUserId = async (): Promise<string> => {
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) {
    throw mapDatabaseError({ code: 'PGRST116', message: 'Usuário não autenticado' });
  }
  return userId;
};

const deleteSessionRow = async (id: string, signal: AbortSignal): Promise<boolean> => {
  const { error } = await supabase
    .from('workout_sessions')
    .delete()
    .eq('id', id)
    .abortSignal(signal);
  return !error;
};

/**
 * The server answered with a database error (it has a code). Aborted and
 * network failures have an empty code: the request may still land later.
 */
const isServerResponse = (error: { code?: string }): boolean =>
  typeof error.code === 'string' && error.code.length > 0;

const toDatabaseErrorShape = (err: unknown): { code?: string; message: string } => {
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const { code, message } = err as { code?: unknown; message?: unknown };
    return {
      code: typeof code === 'string' ? code : undefined,
      message: typeof message === 'string' ? message : 'Erro ao salvar treino',
    };
  }
  return { message: 'Erro ao salvar treino' };
};

export const workoutService = {
  async getPlans(): Promise<WorkoutPlan[]> {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from('workout_plans')
      .select(`
        *,
        workout_plan_days (
          *,
          workout_plan_exercises (
            *,
            exercise_rep_schemes (*)
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      throw mapDatabaseError(error);
    }

    return (data ?? []).map(rowToPlan);
  },

  async savePlan(draft: WorkoutPlan): Promise<WorkoutPlan> {
    const userId = await getUserId();

    // 0. Deactivate current active plan
    await supabase
      .from('workout_plans')
      .update({ is_active: false, finished_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('is_active', true);

    // 1. Insert plan
    const expiresAt = draft.durationDays
      ? new Date(Date.now() + draft.durationDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const { data: planRow, error: planError } = await supabase
      .from('workout_plans')
      .insert({
        user_id: userId,
        name: draft.name,
        is_active: true,
        duration_days: draft.durationDays,
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (planError) {
      throw mapDatabaseError(planError);
    }

    const planId = planRow.id;

    // 2. Insert days
    const dayInserts = draft.days.map((day, i) => dayToRow(day, planId, i));

    const { data: dayRows, error: daysError } = await supabase
      .from('workout_plan_days')
      .insert(dayInserts)
      .select();

    if (daysError) {
      throw mapDatabaseError(daysError);
    }

    // Map day names to UUIDs
    const dayNameToId = new Map<string, string>();
    for (const row of dayRows) {
      dayNameToId.set(row.day_name, row.id);
    }

    // 3. Insert exercises (without conjugated_id first)
    const localIdToExercise: { localId: string; dayId: string; sortOrder: number }[] = [];
    const exerciseInserts: Record<string, unknown>[] = [];

    for (const day of draft.days) {
      const dayId = dayNameToId.get(day.name);
      if (!dayId) { continue; }

      day.exercises.forEach((exercise, i) => {
        localIdToExercise.push({ localId: exercise.id, dayId, sortOrder: i });
        exerciseInserts.push(exerciseToRow(exercise, dayId, i));
      });
    }

    if (exerciseInserts.length === 0) {
      return rowToPlan({
        ...planRow,
        workout_plan_days: dayRows.map((r: Record<string, unknown>) => ({
          ...r,
          workout_plan_exercises: [],
        })),
      });
    }

    const { data: exerciseRows, error: exError } = await supabase
      .from('workout_plan_exercises')
      .insert(exerciseInserts)
      .select();

    if (exError) {
      throw mapDatabaseError(exError);
    }

    // Build local ID → UUID map
    // exerciseRows come back in insertion order
    const localIdToUuid = new Map<string, string>();
    for (let i = 0; i < exerciseRows.length; i++) {
      localIdToUuid.set(localIdToExercise[i].localId, exerciseRows[i].id);
    }

    // 4. Update conjugated_id references
    const conjugatedUpdates: Promise<void>[] = [];
    for (const day of draft.days) {
      for (const exercise of day.exercises) {
        if (exercise.conjugatedId) {
          const exerciseUuid = localIdToUuid.get(exercise.id);
          const conjugatedUuid = localIdToUuid.get(exercise.conjugatedId);
          if (exerciseUuid && conjugatedUuid) {
            conjugatedUpdates.push(
              (async () => {
                const { error: updError } = await supabase
                  .from('workout_plan_exercises')
                  .update({ conjugated_id: conjugatedUuid })
                  .eq('id', exerciseUuid);
                if (updError) {
                  throw mapDatabaseError(updError);
                }
              })(),
            );
          }
        }
      }
    }
    await Promise.all(conjugatedUpdates);

    // 5. Insert rep schemes
    const schemeInserts: Record<string, unknown>[] = [];
    for (const day of draft.days) {
      for (const exercise of day.exercises) {
        if (!exercise.fixedReps && exercise.repSchemes?.length) {
          const exerciseUuid = localIdToUuid.get(exercise.id);
          if (!exerciseUuid) { continue; }
          exercise.repSchemes.forEach((scheme, i) => {
            schemeInserts.push(repSchemeToRow(scheme, exerciseUuid, i));
          });
        }
      }
    }

    if (schemeInserts.length > 0) {
      const { error: schemeError } = await supabase
        .from('exercise_rep_schemes')
        .insert(schemeInserts);

      if (schemeError) {
        throw mapDatabaseError(schemeError);
      }
    }

    // 6. Re-fetch the complete plan to return consistent data
    const { data: fullPlan, error: fetchError } = await supabase
      .from('workout_plans')
      .select(`
        *,
        workout_plan_days (
          *,
          workout_plan_exercises (
            *,
            exercise_rep_schemes (*)
          )
        )
      `)
      .eq('id', planId)
      .single();

    if (fetchError) {
      throw mapDatabaseError(fetchError);
    }

    return rowToPlan(fullPlan);
  },

  async getSessions(): Promise<WorkoutSession[]> {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from('workout_sessions')
      .select('*, workout_session_weights (*), workout_session_feedback (*)')
      .eq('user_id', userId)
      .order('finished_at', { ascending: false });

    if (error) {
      throw mapDatabaseError(error);
    }

    return (data ?? []).map(rowToSession);
  },

  async setActivePlan(planId: string): Promise<WorkoutPlan[]> {
    const userId = await getUserId();

    // Deactivate all
    const { error: deactivateError } = await supabase
      .from('workout_plans')
      .update({ is_active: false, finished_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('is_active', true);

    if (deactivateError) {
      throw mapDatabaseError(deactivateError);
    }

    // Activate target
    const { error: activateError } = await supabase
      .from('workout_plans')
      .update({ is_active: true, finished_at: null })
      .eq('id', planId);

    if (activateError) {
      throw mapDatabaseError(activateError);
    }

    // Re-fetch all plans
    return this.getPlans();
  },

  async renewPlan(planId: string, days: number): Promise<void> {
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from('workout_plans')
      .update({ duration_days: days, expires_at: expiresAt, expiry_dismissed: false })
      .eq('id', planId);

    if (error) {
      throw mapDatabaseError(error);
    }
  },

  async dismissExpiry(planId: string): Promise<void> {
    const { error } = await supabase
      .from('workout_plans')
      .update({ expiry_dismissed: true })
      .eq('id', planId);

    if (error) {
      throw mapDatabaseError(error);
    }
  },

  async updatePlan(planId: string, draft: WorkoutPlan): Promise<WorkoutPlan> {
    await getUserId();

    // 1. Update plan metadata
    const expiresAt = draft.durationDays
      ? new Date(Date.now() + draft.durationDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const { error: planError } = await supabase
      .from('workout_plans')
      .update({
        name: draft.name,
        duration_days: draft.durationDays,
        expires_at: expiresAt,
        expiry_dismissed: false,
      })
      .eq('id', planId);

    if (planError) {
      throw mapDatabaseError(planError);
    }

    // 2. Delete old days (cascades to exercises and rep_schemes)
    const { error: deleteError } = await supabase
      .from('workout_plan_days')
      .delete()
      .eq('plan_id', planId);

    if (deleteError) {
      throw mapDatabaseError(deleteError);
    }

    // 3. Re-insert days
    const dayInserts = draft.days.map((day, i) => dayToRow(day, planId, i));

    const { data: dayRows, error: daysError } = await supabase
      .from('workout_plan_days')
      .insert(dayInserts)
      .select();

    if (daysError) {
      throw mapDatabaseError(daysError);
    }

    const dayNameToId = new Map<string, string>();
    for (const row of dayRows) {
      dayNameToId.set(row.day_name, row.id);
    }

    // 4. Re-insert exercises
    const localIdToExercise: { localId: string }[] = [];
    const exerciseInserts: Record<string, unknown>[] = [];

    for (const day of draft.days) {
      const dayId = dayNameToId.get(day.name);
      if (!dayId) { continue; }
      day.exercises.forEach((exercise, i) => {
        localIdToExercise.push({ localId: exercise.id });
        exerciseInserts.push(exerciseToRow(exercise, dayId, i));
      });
    }

    if (exerciseInserts.length > 0) {
      const { data: exerciseRows, error: exError } = await supabase
        .from('workout_plan_exercises')
        .insert(exerciseInserts)
        .select();

      if (exError) {
        throw mapDatabaseError(exError);
      }

      const localIdToUuid = new Map<string, string>();
      for (let i = 0; i < exerciseRows.length; i++) {
        localIdToUuid.set(localIdToExercise[i].localId, exerciseRows[i].id);
      }

      // 5. Update conjugated_id references
      const conjugatedUpdates: Promise<void>[] = [];
      for (const day of draft.days) {
        for (const exercise of day.exercises) {
          if (exercise.conjugatedId) {
            const exerciseUuid = localIdToUuid.get(exercise.id);
            const conjugatedUuid = localIdToUuid.get(exercise.conjugatedId);
            if (exerciseUuid && conjugatedUuid) {
              conjugatedUpdates.push(
                (async () => {
                  const { error: updError } = await supabase
                    .from('workout_plan_exercises')
                    .update({ conjugated_id: conjugatedUuid })
                    .eq('id', exerciseUuid);
                  if (updError) { throw mapDatabaseError(updError); }
                })(),
              );
            }
          }
        }
      }
      await Promise.all(conjugatedUpdates);

      // 6. Insert rep schemes
      const schemeInserts: Record<string, unknown>[] = [];
      for (const day of draft.days) {
        for (const exercise of day.exercises) {
          if (!exercise.fixedReps && exercise.repSchemes?.length) {
            const exerciseUuid = localIdToUuid.get(exercise.id);
            if (!exerciseUuid) { continue; }
            exercise.repSchemes.forEach((scheme, i) => {
              schemeInserts.push(repSchemeToRow(scheme, exerciseUuid, i));
            });
          }
        }
      }

      if (schemeInserts.length > 0) {
        const { error: schemeError } = await supabase
          .from('exercise_rep_schemes')
          .insert(schemeInserts);
        if (schemeError) { throw mapDatabaseError(schemeError); }
      }
    }

    // 7. Re-fetch complete plan
    const { data: fullPlan, error: fetchError } = await supabase
      .from('workout_plans')
      .select(`
        *,
        workout_plan_days (
          *,
          workout_plan_exercises (
            *,
            exercise_rep_schemes (*)
          )
        )
      `)
      .eq('id', planId)
      .single();

    if (fetchError) {
      throw mapDatabaseError(fetchError);
    }

    return rowToPlan(fullPlan);
  },

  async deletePlan(planId: string): Promise<void> {
    const { error } = await supabase
      .from('workout_plans')
      .delete()
      .eq('id', planId);

    if (error) {
      throw mapDatabaseError(error);
    }
  },

  /**
   * Saves a finished workout in at most 2 sequential round trips (B4):
   * session row, then weights / times / feedback in parallel.
   * - The session id is deterministic (user + startedAt), so a retry can never
   *   duplicate it: a leftover row from an attempt whose response was lost is
   *   replaced (delete cascades its children) instead of duplicated.
   * - Rollback (delete the session, cascade) only when the server answered a
   *   child insert with an error. On timeout / network failure nothing is sent:
   *   a late DELETE could otherwise remove the session of a successful retry.
   *   The retry replaces the leftover row through the 23505 path instead.
   * - Aborting after SAVE_SESSION_TIMEOUT_MS gives a TIMEOUT AppError. The
   *   caller keeps the active workout on failure.
   */
  async saveSession(session: WorkoutSession): Promise<WorkoutSession> {
    const controller = new AbortController();
    const { signal } = controller;
    const timeout = setTimeout(() => controller.abort(), SAVE_SESSION_TIMEOUT_MS);
    const mark = createStepTimer('saveSession');
    try {
      // 1. User id from the local auth session (no round trip unless the token expired)
      const userId = await raceAbort(getUserId(), signal);
      const newId = buildSessionId(userId, session.startedAt);
      mark('auth session');

      const insertSessionRow = () =>
        supabase
          .from('workout_sessions')
          .insert({ ...sessionToRow(session, userId), id: newId })
          .select()
          .abortSignal(signal)
          .single();

      // 2. Insert session
      let { data: sessionRow, error: sessionError } = await raceAbort(insertSessionRow(), signal);
      if (sessionError?.code === '23505') {
        // A previous attempt reached the server but its response was lost:
        // replace that row (and its children) instead of creating a new one.
        await raceAbort(deleteSessionRow(newId, signal), signal);
        ({ data: sessionRow, error: sessionError } = await raceAbort(insertSessionRow(), signal));
      }
      if (sessionError || !sessionRow) {
        throw sessionError ?? { code: 'PGRST116', message: 'Sessão não retornada' };
      }
      mark('insert session');

      // 3. Children in parallel (weights, per-exercise times, feedback)
      const id = sessionRow.id;
      const exerciseDurations = session.exerciseDurations ?? [];
      const childInserts = [
        session.exerciseWeights.length > 0
          ? supabase
              .from('workout_session_weights')
              .insert(session.exerciseWeights.map((w) => weightToRow(w, id)))
              .abortSignal(signal)
          : null,
        exerciseDurations.length > 0
          ? supabase
              .from('workout_session_exercise_times')
              .insert(exerciseDurations.map((d) => exerciseTimeToRow(d, id)))
              .abortSignal(signal)
          : null,
        session.feedback
          ? supabase
              .from('workout_session_feedback')
              .insert(feedbackToRow(session.feedback, id))
              .abortSignal(signal)
          : null,
      ];
      const results = await raceAbort(
        Promise.all(childInserts.map(insert => insert ?? Promise.resolve({ error: null }))),
        signal,
      );
      const childErrors = results.flatMap(r => (r.error ? [r.error] : []));
      if (childErrors.length > 0) {
        // Promise.all waited for every child, so none of them is still in
        // flight. Roll back only if all failures are server answers.
        if (!signal.aborted && childErrors.every(isServerResponse)) {
          await raceAbort(deleteSessionRow(id, signal), signal).catch(() => false);
          mark('rollback');
        }
        throw childErrors[0];
      }
      mark('insert children (parallel)');

      return buildSavedSession(session, sessionRow);
    } catch (err) {
      if (signal.aborted || err instanceof AbortedError) {
        throw mapTimeoutError(err);
      }
      if (err instanceof AppError) {
        throw err;
      }
      throw mapDatabaseError(toDatabaseErrorShape(err));
    } finally {
      clearTimeout(timeout);
    }
  },
};
