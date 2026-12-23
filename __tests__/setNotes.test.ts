import type { ExerciseWeight } from '../src/types/workout';
import { buildSetNoteItems, groupSetHasNote } from '../src/utils/setNotes';

const weights: Record<string, ExerciseWeight> = {
  a: { exerciseId: 'a', exerciseName: 'Supino', uniform: true, weights: ['20'], notes: ['', 'aumentar pra 25', ''] },
  b: { exerciseId: 'b', exerciseName: 'Crucifixo', uniform: true, weights: ['10'] },
};
const single = [{ id: 'a', name: 'Supino', totalSets: 3 }];
const pair = [
  { id: 'a', name: 'Supino', totalSets: 3 },
  { id: 'b', name: 'Crucifixo', totalSets: 3 },
];

describe('groupSetHasNote', () => {
  it('flags only the sets that have a note', () => {
    expect(groupSetHasNote(single, weights, 0)).toBe(false);
    expect(groupSetHasNote(single, weights, 1)).toBe(true);
    expect(groupSetHasNote(pair, weights, 1)).toBe(true);
    expect(groupSetHasNote([{ id: 'b', name: 'Crucifixo' }], weights, 1)).toBe(false);
  });

  it('handles exercises without stored weight', () => {
    expect(groupSetHasNote([{ id: 'x', name: 'X' }], weights, 0)).toBe(false);
  });
});

describe('buildSetNoteItems', () => {
  it('lists notes without exercise name for a single exercise', () => {
    expect(buildSetNoteItems(single, weights)).toEqual([
      { key: 'a-1', setIndex: 1, exerciseName: null, text: 'aumentar pra 25' },
    ]);
  });

  it('prefixes the exercise name in a pair', () => {
    const items = buildSetNoteItems(pair, {
      ...weights,
      b: { ...weights.b, notes: ['segurar 2s'] },
    });
    expect(items.map(i => [i.exerciseName, i.setIndex, i.text])).toEqual([
      ['Supino', 1, 'aumentar pra 25'],
      ['Crucifixo', 0, 'segurar 2s'],
    ]);
  });

  it('hides notes of sets that no longer exist in the plan (4 -> 3 sets)', () => {
    const stored: Record<string, ExerciseWeight> = {
      a: { ...weights.a, notes: ['', 'ok', '', 'série removida'] },
    };
    const items = buildSetNoteItems([{ id: 'a', name: 'Supino', totalSets: 3 }], stored);
    expect(items.map(i => i.setIndex)).toEqual([1]);
    expect(stored.a.notes).toHaveLength(4);
  });

  it('returns nothing when there are no notes (old data)', () => {
    expect(buildSetNoteItems(pair, { b: weights.b })).toEqual([]);
  });
});
