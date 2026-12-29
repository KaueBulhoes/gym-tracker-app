export type ProfileRow = {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  height_cm: number;
  weight_kg: number;
  weekly_goal: number;
  fitness_goals: string[];
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PlanRow = {
  id: string;
  user_id: string;
  name: string;
  is_active: boolean;
  finished_at: string | null;
  duration_days: number | null;
  expires_at: string | null;
  expiry_dismissed: boolean;
  created_at: string;
};

export type DayRow = {
  id: string;
  plan_id: string;
  day_name: string;
  description: string | null;
  default_rest: boolean;
  default_rest_seconds: number;
  sort_order: number;
  created_at: string;
};

export type ExerciseRow = {
  id: string;
  day_id: string;
  name: string;
  sets: string;
  reps: string;
  fixed_reps: boolean;
  rest_seconds: number | null;
  notes: string | null;
  conjugated_id: string | null;
  sort_order: number;
  created_at: string;
};

export type RepSchemeRow = {
  id: string;
  exercise_id: string;
  sets: string;
  reps: string;
  sort_order: number;
};

export type SessionRow = {
  id: string;
  user_id: string;
  plan_id: string;
  day_name: string;
  started_at: string;
  finished_at: string;
  duration_seconds: number;
  created_at: string;
};

export type WeightRow = {
  id: string;
  session_id: string;
  exercise_name: string;
  uniform: boolean;
  weights: string[];
  /** Exercise note (migration 010). Null/absent when there is no note. */
  note?: string | null;
  /**
   * DEPRECATED per-set notes (migration 009). Only read as a fallback when
   * `note` is null; never written. Will be dropped by a future migration.
   */
  notes?: string[] | null;
  /** Reps of each set when changed in the session (migration 011). Null = plan. */
  set_reps?: string[] | null;
  /** Rest (s) after each set when changed in the session (migration 011). Null = default. */
  rests?: string[] | null;
  created_at: string;
};

export type ExerciseTimeRow = {
  id: string;
  session_id: string;
  exercise_name: string;
  duration_seconds: number;
  created_at: string;
};

export type FeedbackRow = {
  id: string;
  session_id: string;
  intensity: 'light' | 'moderate' | 'intense';
  difficult_exercises: string[];
  comment: string | null;
  created_at: string;
};

// Catálogo global de exercícios (tabela `exercises`)
export type CatalogExerciseRow = {
  id: string;
  name: string;
  muscle_group: string;
  target_muscle: string;
  secondary_muscles: string[];
  equipment: string;
  equipment_category: string;
  exercise_kind: string;
  source_name: string;
  source_url: string | null;
  media_url: string | null;
  // Opcionais: só existem depois da migration 005
  preparation?: string[] | null;
  execution?: string[] | null;
  tips?: string[] | null;
  created_at: string;
};
