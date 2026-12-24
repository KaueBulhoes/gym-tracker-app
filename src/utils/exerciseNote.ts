import type { ExerciseWeight } from '../types/workout';

/** Max length of the free-text note of one exercise. */
export const MAX_EXERCISE_NOTE_LENGTH = 300;

export type ExerciseNoteItem = {
  key: string;
  /** Set only for paired (conjugated) exercises, to tell them apart. */
  exerciseName: string | null;
  text: string;
};

type NoteExercise = { id: string; name: string };

/** Trimmed note, or undefined when blank/absent (the field is then omitted). */
export const normalizeNote = (text: string | null | undefined): string | undefined => {
  const trimmed = text?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
};

/**
 * Converts the legacy per-set notes (`notes: string[]`, used on 2026-12-23
 * before the single note) into one note: non-blank entries, one per line.
 */
export const legacyNotesToNote = (notes: unknown): string | undefined => {
  if (!Array.isArray(notes)) {
    return undefined;
  }
  const lines = notes
    .filter((n): n is string => typeof n === 'string')
    .map(n => n.trim())
    .filter(Boolean);
  return normalizeNote(lines.join('\n'));
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Migrates the exercise weights of an active workout read from AsyncStorage:
 * the legacy `notes` array becomes `note`. Other fields are kept as they are.
 */
export const migrateStoredWeights = (raw: unknown): Record<string, ExerciseWeight> => {
  if (!isRecord(raw)) {
    return {};
  }
  const result: Record<string, ExerciseWeight> = {};
  Object.entries(raw).forEach(([id, value]) => {
    if (!isRecord(value)) {
      return;
    }
    const { notes, note, ...rest } = value;
    const migrated =
      typeof note === 'string' ? normalizeNote(note) : legacyNotesToNote(notes);
    result[id] = {
      ...(rest as Omit<ExerciseWeight, 'note'>),
      ...(migrated ? { note: migrated } : {}),
    };
  });
  return result;
};

/** Notes of the group's exercises, in order, for the open accordion. */
export const buildExerciseNoteItems = (
  exercises: NoteExercise[],
  weights: Record<string, ExerciseWeight>,
): ExerciseNoteItem[] => {
  const isPair = exercises.length > 1;
  return exercises.flatMap(ex => {
    const text = normalizeNote(weights[ex.id]?.note);
    return text ? [{ key: ex.id, exerciseName: isPair ? ex.name : null, text }] : [];
  });
};
