import { useWorkoutStore } from '../stores/workoutStore';
import { computeElapsedSeconds } from '../utils/workoutTimer';
import { useClockTick } from './useClockTick';

/** Elapsed seconds of the active workout, derived from its timestamps. */
export const useElapsedSeconds = (): number => {
  const accumulatedSeconds = useWorkoutStore(
    state => state.activeWorkout?.accumulatedSeconds ?? 0,
  );
  const resumedAt = useWorkoutStore(
    state => state.activeWorkout?.resumedAt ?? null,
  );
  const now = useClockTick(resumedAt !== null);

  return computeElapsedSeconds({ accumulatedSeconds, resumedAt }, now);
};
