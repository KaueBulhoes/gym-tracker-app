import { useWorkoutStore } from '../src/stores/workoutStore';
import type { ActiveWorkout } from '../src/types/workout';
import {
  buildBottomActionConfirm,
  getBottomActionMode,
  getBottomButtonLabels,
} from '../src/utils/bottomActions';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
}));
jest.mock('../src/services/workoutService', () => ({ workoutService: {} }));

const T0 = Date.parse('2026-12-23T10:00:00.000Z');
const iso = (ms: number) => new Date(ms).toISOString();

const PAIR = {
  id: 'a',
  exercises: [
    { id: 'a', totalSets: 3 },
    { id: 'b', totalSets: 2 },
  ],
};

const workout = (overrides: Partial<ActiveWorkout> = {}): ActiveWorkout => ({
  planId: 'p1',
  dayName: 'Push',
  startedAt: iso(T0),
  accumulatedSeconds: 0,
  resumedAt: iso(T0),
  rest: { endsAt: iso(T0 + 60_000), totalSeconds: 60, minimized: false },
  isPaused: false,
  completedSets: { a: [0], b: [], c: [0, 1] },
  exerciseWeights: {
    a: { exerciseId: 'a', exerciseName: 'A', uniform: true, weights: ['20'], notes: ['subir'] },
  },
  activeGroupId: 'a',
  exerciseTimers: {
    a: { groupId: 'a', accumulatedSeconds: 0, resumedAt: iso(T0) },
    c: { groupId: 'c', accumulatedSeconds: 30, resumedAt: null },
  },
  exerciseDurations: { d: 50 },
  ...overrides,
});

describe('bottom action mode and texts (F4)', () => {
  it('acts on the exercise only when the active id belongs to the day', () => {
    expect(getBottomActionMode(null, ['a', 'b'])).toBe('day');
    expect(getBottomActionMode(undefined, ['a'])).toBe('day');
    expect(getBottomActionMode('zz', ['a', 'b'])).toBe('day');
    expect(getBottomActionMode('a', ['a', 'b'])).toBe('exercise');
  });

  it('changes the button labels with the mode', () => {
    const day = getBottomButtonLabels('day', '');
    expect(day.finish).toEqual({ title: 'Finalizar', subtitle: 'treino', accessibilityLabel: 'Finalizar treino' });
    expect(day.reset.accessibilityLabel).toBe('Zerar treino');
    const ex = getBottomButtonLabels('exercise', 'Supino reto');
    expect(ex.finish.subtitle).toBe('exercício');
    expect(ex.finish.accessibilityLabel).toBe('Finalizar exercício Supino reto');
    expect(ex.reset.accessibilityLabel).toBe('Zerar exercício Supino reto');
  });

  it('names the exercise or the day in the confirmation', () => {
    const names = { exerciseName: 'Supino reto', dayName: 'Push' };
    expect(buildBottomActionConfirm('finish', 'exercise', names)).toMatchObject({
      title: 'Finalizar Supino reto?',
      confirmLabel: 'Finalizar exercício',
      destructive: false,
    });
    expect(buildBottomActionConfirm('reset', 'exercise', names)).toMatchObject({
      title: 'Zerar Supino reto?',
      confirmLabel: 'Zerar exercício',
      destructive: true,
    });
    expect(buildBottomActionConfirm('finish', 'day', names)).toMatchObject({
      title: 'Finalizar o treino de Push?',
      confirmLabel: 'Finalizar treino',
    });
    expect(buildBottomActionConfirm('reset', 'day', names)).toMatchObject({
      title: 'Zerar o treino de Push?',
      confirmLabel: 'Zerar treino',
      destructive: true,
    });
  });
});

describe('finishActiveExercise / resetActiveExercise (F4)', () => {
  beforeEach(() => {
    jest.spyOn(Date, 'now').mockReturnValue(T0 + 90_000);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('finish marks the missing sets, records the time and clears the active one', () => {
    useWorkoutStore.setState({ activeWorkout: workout() });
    useWorkoutStore.getState().finishActiveExercise(PAIR);
    const next = useWorkoutStore.getState().activeWorkout!;
    expect(next.completedSets).toEqual({ a: [0, 1, 2], b: [0, 1], c: [0, 1] });
    expect(next.exerciseDurations).toEqual({ d: 50, a: 90, b: 90 });
    expect(next.exerciseTimers).toEqual({ c: workout().exerciseTimers!.c });
    expect(next.activeGroupId).toBeNull();
    // The rest timer is untouched.
    expect(next.rest).toEqual(workout().rest);
  });

  it('reset unchecks only the active group and keeps weights and notes', () => {
    useWorkoutStore.setState({ activeWorkout: workout({ exerciseDurations: { a: 10, b: 10, d: 50 } }) });
    useWorkoutStore.getState().resetActiveExercise(PAIR);
    const next = useWorkoutStore.getState().activeWorkout!;
    expect(next.completedSets).toEqual({ a: [], b: [], c: [0, 1] });
    expect(next.exerciseTimers).toEqual({ c: workout().exerciseTimers!.c });
    expect(next.exerciseDurations).toEqual({ d: 50 });
    expect(next.activeGroupId).toBeNull();
    expect(next.exerciseWeights).toEqual(workout().exerciseWeights);
  });

  it('does nothing when the group is not the active one', () => {
    const before = workout({ activeGroupId: 'c' });
    useWorkoutStore.setState({ activeWorkout: before });
    useWorkoutStore.getState().finishActiveExercise(PAIR);
    useWorkoutStore.getState().resetActiveExercise(PAIR);
    expect(useWorkoutStore.getState().activeWorkout).toBe(before);
  });
});
