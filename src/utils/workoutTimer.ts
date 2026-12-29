import type { ActiveRest, ActiveWorkout } from '../types/workout';
import { migrateStoredWeights } from './exerciseNote';

type ElapsedSource = Pick<ActiveWorkout, 'accumulatedSeconds' | 'resumedAt'>;

const toMillis = (iso: string): number => {
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? NaN : ms;
};

/**
 * Total workout time in whole seconds, derived from timestamps so it keeps
 * advancing while the JS thread is suspended (background / screen off).
 */
export const computeElapsedSeconds = (
  workout: ElapsedSource,
  now: number,
): number => {
  const accumulated = Math.max(0, workout.accumulatedSeconds || 0);
  if (!workout.resumedAt) {
    return Math.floor(accumulated);
  }

  const resumedMs = toMillis(workout.resumedAt);
  if (Number.isNaN(resumedMs)) {
    return Math.floor(accumulated);
  }

  const running = Math.max(0, (now - resumedMs) / 1000);
  return Math.floor(accumulated + running);
};

/** Closes the current running segment, returning the new accumulated value. */
/** Seconds as HH:MM:SS (workout clock). */
export const formatClock = (totalSeconds: number): string => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const accumulateRunningSegment = (
  workout: ElapsedSource,
  now: number,
): number => {
  const accumulated = Math.max(0, workout.accumulatedSeconds || 0);
  if (!workout.resumedAt) {
    return accumulated;
  }

  const resumedMs = toMillis(workout.resumedAt);
  if (Number.isNaN(resumedMs)) {
    return accumulated;
  }

  return accumulated + Math.max(0, (now - resumedMs) / 1000);
};

/** Remaining rest time in whole seconds (rounded up); 0 when finished or absent. */
export const computeRestRemainingSeconds = (
  rest: Pick<ActiveRest, 'endsAt'> | null,
  now: number,
): number => {
  if (!rest) {
    return 0;
  }

  const endsMs = toMillis(rest.endsAt);
  if (Number.isNaN(endsMs)) {
    return 0;
  }

  return Math.max(0, Math.ceil((endsMs - now) / 1000));
};

export const buildRest = (seconds: number, now: number): ActiveRest => ({
  endsAt: new Date(now + seconds * 1000).toISOString(),
  totalSeconds: seconds,
  minimized: false,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseRest = (value: unknown, now: number): ActiveRest | null => {
  if (!isRecord(value) || typeof value.endsAt !== 'string') {
    return null;
  }

  const rest: ActiveRest = {
    endsAt: value.endsAt,
    totalSeconds:
      typeof value.totalSeconds === 'number' ? value.totalSeconds : 0,
    // Rests persisted before F2 have no `minimized` flag: show the modal.
    minimized: value.minimized === true,
  };

  return computeRestRemainingSeconds(rest, now) > 0 ? rest : null;
};

/**
 * Normalizes an ActiveWorkout read from AsyncStorage. Supports the legacy
 * format (`elapsedSeconds` counter) by converting it to timestamp fields.
 * Unknown extra fields are preserved. Returns null if the payload is invalid.
 */
export const normalizeStoredActiveWorkout = (
  raw: unknown,
  now: number,
): ActiveWorkout | null => {
  if (
    !isRecord(raw) ||
    typeof raw.planId !== 'string' ||
    typeof raw.dayName !== 'string'
  ) {
    return null;
  }

  const { elapsedSeconds, ...others } = raw;
  const isPaused = raw.isPaused === true;
  const nowIso = new Date(now).toISOString();

  // Legacy payloads only have `elapsedSeconds`; the time the app spent closed
  // is unknown for them, so the current segment restarts at `now`.
  const accumulatedSeconds =
    typeof raw.accumulatedSeconds === 'number'
      ? raw.accumulatedSeconds
      : typeof elapsedSeconds === 'number'
      ? elapsedSeconds
      : 0;

  let resumedAt: string | null = null;
  if (!isPaused) {
    resumedAt = typeof raw.resumedAt === 'string' ? raw.resumedAt : nowIso;
  }

  return {
    ...(others as Partial<ActiveWorkout>),
    planId: raw.planId,
    dayName: raw.dayName,
    startedAt:
      typeof raw.startedAt === 'string' ? raw.startedAt : nowIso,
    accumulatedSeconds,
    resumedAt,
    rest: parseRest(raw.rest, now),
    isPaused,
    completedSets: isRecord(raw.completedSets)
      ? (raw.completedSets as ActiveWorkout['completedSets'])
      : {},
    // Converts the legacy per-set `notes` (2026-12-23) into the single `note`.
    exerciseWeights: migrateStoredWeights(raw.exerciseWeights),
    // Payloads saved before F3 (2026-12-23) have no active exercise.
    activeGroupId: typeof raw.activeGroupId === 'string' ? raw.activeGroupId : null,
  };
};
