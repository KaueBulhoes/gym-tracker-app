import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useWorkoutStore } from '../stores/workoutStore';
import type { Exercise } from '../types/workout';
import {
  buildSetList,
  countGroupCompletedSets,
  exercisesWithSet,
  isGroupCompleted,
  isGroupSetCompleted,
  toTimedGroup,
  type ExerciseGroup,
} from '../utils/exerciseGroups';
import { readExerciseTimers } from '../utils/exerciseTimer';
import { useExerciseTimer } from './useExerciseTimer';

export type UncheckSetTarget = { groupId: string; setIndex: number };

/**
 * Accordion state of the active workout: which group is expanded, set
 * toggling (with the B3 confirmation) and keeping the exercise timers in
 * sync with the sets. `onRestAfterSet` is called after a set that is not
 * the last one is checked.
 */
export const useActiveExercise = (
  groups: ExerciseGroup[],
  onRestAfterSet: (group: ExerciseGroup) => void,
) => {
  const completedSets = useWorkoutStore(s => s.activeWorkout?.completedSets);
  const toggleActiveSet = useWorkoutStore(s => s.toggleActiveSet);
  const toggleActiveExercise = useWorkoutStore(s => s.toggleActiveExercise);
  const exerciseTimer = useExerciseTimer();

  // Reopen the accordion whose timer was running with no set done yet (it was
  // the open one when the user left the screen or the app restarted).
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    const current = useWorkoutStore.getState().activeWorkout;
    if (!current) {
      return null;
    }
    const idle = Object.keys(readExerciseTimers(current)).find(
      groupId => (current.completedSets[groupId] ?? []).length === 0,
    );
    return idle ?? null;
  });
  const [uncheckGroupId, setUncheckGroupId] = useState<string | null>(null);
  const [uncheckSet, setUncheckSet] = useState<UncheckSetTarget | null>(null);

  const sets = completedSets ?? {};
  const isGroupDone = (group: ExerciseGroup) => isGroupCompleted(group, sets);
  const isSetCompleted = (exerciseId: string, setIndex: number) =>
    sets[exerciseId]?.includes(setIndex) ?? false;

  const toggleExpanded = (groupId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const nextId = expandedGroup === groupId ? null : groupId;
    setExpandedGroup(nextId);
    const nextGroup = groups.find(g => g.id === nextId) ?? null;
    const closingGroup = groups.find(g => g.id === expandedGroup) ?? null;
    exerciseTimer.handleExpandedChange(
      closingGroup
        ? {
            group: toTimedGroup(closingGroup),
            completedSetCount: countGroupCompletedSets(closingGroup, sets),
          }
        : null,
      nextGroup ? toTimedGroup(nextGroup) : null,
      nextGroup ? isGroupDone(nextGroup) : false,
    );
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
    // recorded time turns back into a running timer instead of being lost.
    applyGroupSet(exercisesWithSet(group, pending.setIndex), pending.setIndex, false);
    exerciseTimer.reopenGroup(toTimedGroup(group));
  };

  // Keep timers consistent with the sets: record the time as soon as a
  // group is completed, and drop the timer of a collapsed group whose sets
  // were all unchecked (nothing in progress anymore).
  const { timers: exerciseTimers, completeGroup, dropIdleTimers } = exerciseTimer;
  useEffect(() => {
    if (!completedSets) {
      return;
    }
    const idle: string[] = [];
    Object.keys(exerciseTimers).forEach(groupId => {
      const group = groups.find(g => g.id === groupId);
      if (!group) {
        return;
      }
      if (isGroupCompleted(group, completedSets)) {
        completeGroup(toTimedGroup(group));
      } else if (
        groupId !== expandedGroup &&
        countGroupCompletedSets(group, completedSets) === 0
      ) {
        idle.push(groupId);
      }
    });
    dropIdleTimers(idle);
  }, [completeGroup, completedSets, dropIdleTimers, exerciseTimers, expandedGroup, groups]);

  const setGroupDone = (group: ExerciseGroup, target: boolean) => {
    group.exercises.forEach(ex => {
      const setIndexes = buildSetList(ex).map(s => s.index);
      const exDone = (sets[ex.id] ?? []).length >= setIndexes.length;
      if (exDone !== target) {
        toggleActiveExercise(ex.id, setIndexes);
      }
    });
  };

  const toggleGroup = (group: ExerciseGroup) => {
    if (isGroupDone(group)) {
      // Unchecking a completed exercise discards data: ask first (F7).
      setUncheckGroupId(group.id);
      return;
    }
    setGroupDone(group, true);
  };

  const confirmUncheckGroup = () => {
    const group = groups.find(g => g.id === uncheckGroupId);
    setUncheckGroupId(null);
    if (!group) {
      return;
    }
    setGroupDone(group, false);
    exerciseTimer.discardGroup(toTimedGroup(group), expandedGroup === group.id);
  };

  return {
    exerciseTimer,
    expandedGroup,
    toggleExpanded,
    isGroupDone,
    toggleGroupSet,
    toggleGroup,
    uncheckGroup: groups.find(g => g.id === uncheckGroupId),
    confirmUncheckGroup,
    cancelUncheckGroup: () => setUncheckGroupId(null),
    uncheckSet,
    uncheckSetGroup: groups.find(g => g.id === uncheckSet?.groupId),
    confirmUncheckSet,
    cancelUncheckSet: () => setUncheckSet(null),
  };
};
