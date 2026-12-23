import type { ExerciseWeight } from '../types/workout';

export type SetNoteItem = {
  key: string;
  setIndex: number;
  /** Set only for paired (conjugated) exercises, to tell them apart. */
  exerciseName: string | null;
  text: string;
};

type NoteExercise = { id: string; name: string };

const noteAt = (weight: ExerciseWeight | undefined, setIndex: number): string =>
  weight?.notes?.[setIndex]?.trim() ?? '';

/** True when any exercise of the group has a note on this set. */
export const groupSetHasNote = (
  exercises: NoteExercise[],
  weights: Record<string, ExerciseWeight>,
  setIndex: number,
): boolean => exercises.some(ex => noteAt(weights[ex.id], setIndex).length > 0);

/**
 * Flat list of the group's notes, ordered by exercise and then by set.
 * Only sets that still exist (< totalSets) are listed; stored notes of
 * removed sets are kept in the data but not shown.
 */
export const buildSetNoteItems = (
  exercises: (NoteExercise & { totalSets: number })[],
  weights: Record<string, ExerciseWeight>,
): SetNoteItem[] => {
  const isPair = exercises.length > 1;
  const items: SetNoteItem[] = [];
  exercises.forEach(ex => {
    (weights[ex.id]?.notes ?? []).forEach((raw, setIndex) => {
      const text = raw.trim();
      if (text.length > 0 && setIndex < ex.totalSets) {
        items.push({
          key: `${ex.id}-${setIndex}`,
          setIndex,
          exerciseName: isPair ? ex.name : null,
          text,
        });
      }
    });
  });
  return items;
};
