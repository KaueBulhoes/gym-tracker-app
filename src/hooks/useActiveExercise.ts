import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useWorkoutStore } from '../stores/workoutStore';
import type { Exercise } from '../types/workout';
import { getPlayState, type PlayState } from '../utils/activeExercise';
import {
  buildSetList,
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
 * called after a set that is not the last one is checked.
 */
export const useActiveExercise = (
  groups: ExerciseGroup[],
  onRestAfterSet: (group: ExerciseGroup) => void,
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

  const toggleGroupSet = (group: ExerciseGroup, setIndex: number, totalSets: number) => {
    const targets = exercisesWithSet(group, setIndex);
    if (targets.length === 0) {
      return;
    }
    const target = !isGroupSetCompleted(group, sets, setIndex);

    if (!target && isGroupDone(group)) {
      // Unchecking a set of a completed exercise reopens it: ask first (B3).
      setUncheckSet({ groupId: group.id, setIndex });
      return;
    }

    applyGroupSet(targets, setIndex, target);

    if (target && setIndex < totalSets - 1) {
      onRestAfterSet(group);
    }
  };

  const confirmUncheckSet = () => {
    const pending = uncheckSet;
    setUncheckSet(null);
    const group = groups.find(g => g.id === pending?.groupId);
    if (!pending || !group) {
      return;
    }
    // Only this set is unchecked (in both exercises of a pair); the
    // recorded time turns back into a timer instead of being lost.
    applyGroupSet(exercisesWithSet(group, pending.setIndex), pending.setIndex, false);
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
