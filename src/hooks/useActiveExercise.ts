import { useEffect, useRef, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useWorkoutStore } from '../stores/workoutStore';
import type { Exercise } from '../types/workout';
import { getPlayState, type PlayState } from '../utils/activeExercise';
import {
  buildSetList,
  countGroupSets,
  exercisesWithSet,
  isGroupCompleted,
  isGroupSetCompleted,
  toTimedGroup,
  type ExerciseGroup,
} from '../utils/exerciseGroups';
import { useExerciseTimer } from './useExerciseTimer';

export type UncheckSetTarget = { groupId: string; setIndex: number };

/**
 * Accordion state of the active workout (F3, 2026-12-23): which group is
 * expanded (pure consultation, no timer side effects), the play button with
 * the switch confirmation, set toggling (with the B3 confirmation) and
 * recording the time when a timed group gets completed. `onRestAfterSet` is
 * called after any set is checked, the last one included (2026-12-29).
 */
export const useActiveExercise = (
  groups: ExerciseGroup[],
  onRestAfterSet: (group: ExerciseGroup, setIndex: number) => void,
) => {
  const completedSets = useWorkoutStore(s => s.activeWorkout?.completedSets);
  const toggleActiveSet = useWorkoutStore(s => s.toggleActiveSet);
  const exerciseTimer = useExerciseTimer();
  const { activeGroupId } = exerciseTimer;

  // Reopening the screen or the app expands the active exercise.
  const [expandedGroup, setExpandedGroup] = useState<string | null>(
    () => useWorkoutStore.getState().activeWorkout?.activeGroupId ?? null,
  );
  const [switchTargetId, setSwitchTargetId] = useState<string | null>(null);
  const [uncheckSet, setUncheckSet] = useState<UncheckSetTarget | null>(null);

  const sets = completedSets ?? {};
  const isGroupDone = (group: ExerciseGroup) => isGroupCompleted(group, sets);
  const isSetCompleted = (exerciseId: string, setIndex: number) =>
    sets[exerciseId]?.includes(setIndex) ?? false;
  const activeGroup = groups.find(g => g.id === activeGroupId);

  const toggleExpanded = (groupId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedGroup(current => (current === groupId ? null : groupId));
  };

  const expand = (groupId: string) => {
    if (expandedGroup !== groupId) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setExpandedGroup(groupId);
    }
  };

  const startGroup = (group: ExerciseGroup) => {
    exerciseTimer.start(toTimedGroup(group));
    expand(group.id);
  };

  const play = (group: ExerciseGroup) => {
    if (isGroupDone(group)) {
      return;
    }
    if (group.id === activeGroupId) {
      expand(group.id);
      return;
    }
    if (activeGroup && !isGroupDone(activeGroup)) {
      // Another exercise is in progress: confirm before pausing it.
      setSwitchTargetId(group.id);
      return;
    }
    startGroup(group);
  };

  const confirmSwitch = () => {
    const target = groups.find(g => g.id === switchTargetId);
    setSwitchTargetId(null);
    if (target) {
      startGroup(target);
    }
  };

  const applyGroupSet = (targets: Exercise[], setIndex: number, target: boolean) => {
    targets.forEach(ex => {
      if (isSetCompleted(ex.id, setIndex) !== target) {
        toggleActiveSet(ex.id, setIndex, buildSetList(ex).length);
      }
    });
  };

  /** Unchecks `setIndex` and every later set (mirror of checking the earlier ones). */
  const uncheckFrom = (group: ExerciseGroup, setIndex: number) => {
    const total = countGroupSets(group);
    for (let i = setIndex; i < total; i++) {
      applyGroupSet(exercisesWithSet(group, i), i, false);
    }
  };

  /** True when checking every set up to `setIndex` completes the group. */
  const completesGroupUpTo = (group: ExerciseGroup, setIndex: number) =>
    group.exercises.every(ex =>
      buildSetList(ex).every(s => s.index <= setIndex || isSetCompleted(ex.id, s.index)),
    );

  const toggleGroupSet = (group: ExerciseGroup, setIndex: number) => {
    const targets = exercisesWithSet(group, setIndex);
    if (targets.length === 0) {
      return;
    }
    const target = !isGroupSetCompleted(group, sets, setIndex);

    if (!target) {
      if (isGroupDone(group)) {
        // Unchecking a set of a completed exercise reopens it: ask first (B3).
        setUncheckSet({ groupId: group.id, setIndex });
        return;
      }
      uncheckFrom(group, setIndex);
      return;
    }

    const completes = completesGroupUpTo(group, setIndex);
    // Earlier sets the user forgot to check are checked too.
    for (let i = 0; i <= setIndex; i++) {
      applyGroupSet(exercisesWithSet(group, i), i, true);
    }

    // Play was forgotten: checking a set starts the exercise clock. A check
    // that already completes the exercise has no time to measure.
    if (!completes && group.id !== activeGroupId) {
      startGroup(group);
    }

    onRestAfterSet(group, setIndex);
  };

  const confirmUncheckSet = () => {
    const pending = uncheckSet;
    setUncheckSet(null);
    const group = groups.find(g => g.id === pending?.groupId);
    if (!pending || !group) {
      return;
    }
    // This set and the later ones are unchecked (in both exercises of a
    // pair); the recorded time turns back into a timer instead of being lost.
    uncheckFrom(group, pending.setIndex);
    exerciseTimer.reopenGroup(toTimedGroup(group));
  };

  // Record the time as soon as a timed (or active) group is completed; this
  // also clears it as the active exercise.
  const { timers: exerciseTimers, completeGroup } = exerciseTimer;
  useEffect(() => {
    if (!completedSets) {
      return;
    }
    const candidates = new Set(Object.keys(exerciseTimers));
    if (activeGroupId) {
      candidates.add(activeGroupId);
    }
    candidates.forEach(groupId => {
      const group = groups.find(g => g.id === groupId);
      if (group && isGroupCompleted(group, completedSets)) {
        completeGroup(toTimedGroup(group));
      }
    });
  }, [activeGroupId, completeGroup, completedSets, exerciseTimers, groups]);

  // An exercise that gets completed (last set checked or "Finalizar
  // exercício") collapses. Groups already done when the screen opens or
  // expanded again by the user stay as they are.
  const doneIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const done = new Set(
      groups.filter(g => isGroupCompleted(g, completedSets ?? {})).map(g => g.id),
    );
    const previous = doneIdsRef.current;
    doneIdsRef.current = done;
    if (previous && expandedGroup && done.has(expandedGroup) && !previous.has(expandedGroup)) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setExpandedGroup(null);
    }
  }, [completedSets, expandedGroup, groups]);

  const playStateOf = (group: ExerciseGroup): PlayState =>
    getPlayState(group.id, activeGroupId, isGroupDone(group));

  return {
    exerciseTimer,
    activeGroup,
    expandedGroup,
    toggleExpanded,
    isGroupDone,
    playStateOf,
    play,
    switchTarget: groups.find(g => g.id === switchTargetId),
    confirmSwitch,
    cancelSwitch: () => setSwitchTargetId(null),
    toggleGroupSet,
    uncheckSet,
    uncheckSetGroup: groups.find(g => g.id === uncheckSet?.groupId),
    confirmUncheckSet,
    cancelUncheckSet: () => setUncheckSet(null),
  };
};
