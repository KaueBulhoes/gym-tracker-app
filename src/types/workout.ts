export type RepScheme = {
  sets: string;
  reps: string;
};

export type Exercise = {
  id: string;
  name: string;
  loadKg?: string;
  sets: string;
  reps: string;
  fixedReps: boolean;
  repSchemes?: RepScheme[];
  restSeconds?: string;
  notes?: string;
  conjugatedId?: string;
};

export type WorkoutDay = {
  name: string;
  description: string | null;
  exercises: Exercise[];
  defaultRest: boolean;
  defaultRestSeconds: string;
};

export type WorkoutPlan = {
  id: string;
  name: string;
  isActive: boolean;
  finishedAt: string | null;
  durationDays: number | null;
  expiresAt: string | null;
  expiryDismissed: boolean;
  days: WorkoutDay[];
  createdAt: string;
};

export type ExerciseWeight = {
  exerciseId: string;
  exerciseName: string;
  uniform: boolean;
  weights: string[];
  /** Free-text note of the exercise (trimmed). Omitted when there is none. */
  note?: string;
  /**
   * Reps of each set when the session's set list differs from the plan
   * (sets added/removed in the weight modal, 2026-12-29). Omitted = plan.
   */
  setReps?: string[];
  /**
   * Rest in seconds after each set when some value differs from the
   * exercise default ('' = no rest after that set). Omitted = default.
   */
  rests?: string[];
};

export type WorkoutIntensity = 'light' | 'moderate' | 'intense';

export type WorkoutFeedback = {
  intensity: WorkoutIntensity;
  difficultExercises: string[];
  comment: string | null;
};

export type ExerciseDuration = {
  exerciseName: string;
  durationSeconds: number;
};

/**
 * Per-exercise stopwatch (one per accordion group; only the active one runs).
 * Time is derived from timestamps: accumulatedSeconds + (now - resumedAt).
 * resumedAt is null while paused.
 */
export type ExerciseTimer = {
  groupId: string;
  accumulatedSeconds: number;
  resumedAt: string | null;
};

/** Accordion group (single exercise or conjugated pair) as the timers see it. */
export type TimedGroup = {
  id: string;
  exerciseIds: string[];
};

export type WorkoutSession = {
  id: string;
  planId: string;
  dayName: string;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  exerciseWeights: ExerciseWeight[];
  feedback: WorkoutFeedback | null;
  exerciseDurations?: ExerciseDuration[];
};

export type ActiveRest = {
  /** ISO timestamp at which the rest period ends. */
  endsAt: string;
  totalSeconds: number;
  /** Rest collapsed into the header box (F2). Missing in older payloads = false. */
  minimized: boolean;
};

export type ActiveWorkout = {
  planId: string;
  dayName: string;
  startedAt: string;
  /** Seconds from every running segment already closed by a pause (may be fractional). */
  accumulatedSeconds: number;
  /** ISO timestamp of when the current running segment started; null while paused. */
  resumedAt: string | null;
  rest: ActiveRest | null;
  isPaused: boolean;
  completedSets: Record<string, number[]>;
  exerciseWeights: Record<string, ExerciseWeight>;
  // Optional so active workouts persisted before these fields existed still load.
  /** @deprecated single-timer format (before 2026-12-21 v2); read via readExerciseTimers. */
  exerciseTimer?: ExerciseTimer | null;
  /** Per-exercise timers, keyed by group id. Only the active group's timer runs (F3). */
  exerciseTimers?: Record<string, ExerciseTimer>;
  exerciseDurations?: Record<string, number>;
  /** Group whose play was pressed (F3, 2026-12-23); null = none. Missing in older payloads = null. */
  activeGroupId: string | null;
};
