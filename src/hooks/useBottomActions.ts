import { useState } from 'react';
import { useWorkoutStore } from '../stores/workoutStore';
import {
  buildBottomActionConfirm,
  getBottomActionMode,
  getBottomButtonLabels,
  type BottomAction,
  type BottomActionMode,
} from '../utils/bottomActions';
import { getGroupName, toSetCountExercises, type ExerciseGroup } from '../utils/exerciseGroups';

type PendingAction = {
  action: BottomAction;
  mode: BottomActionMode;
  /** Group the action targets (exercise mode), captured when the button was pressed. */
  group: ExerciseGroup | null;
};

interface UseBottomActionsParams {
  groups: ExerciseGroup[];
  activeGroup: ExerciseGroup | undefined;
  dayName: string;
  onFinishDay: () => void;
  onResetDay: () => void;
}

/**
 * F4 (2026-12-23): "Finalizar" and "Zerar" act on the active exercise when
 * there is one, otherwise on the day. Both always ask for confirmation in a
 * single ConfirmModal whose texts name what is affected.
 */
export const useBottomActions = ({
  groups,
  activeGroup,
  dayName,
  onFinishDay,
  onResetDay,
}: UseBottomActionsParams) => {
  const finishActiveExercise = useWorkoutStore(s => s.finishActiveExercise);
  const resetActiveExercise = useWorkoutStore(s => s.resetActiveExercise);
  const [pending, setPending] = useState<PendingAction | null>(null);

  const mode = getBottomActionMode(activeGroup?.id ?? null, groups.map(g => g.id));
  const exerciseName = activeGroup ? getGroupName(activeGroup) : '';
  const labels = getBottomButtonLabels(mode, exerciseName);

  const request = (action: BottomAction) => {
    setPending({ action, mode, group: mode === 'exercise' ? activeGroup ?? null : null });
  };

  const confirm = () => {
    const current = pending;
    setPending(null);
    if (!current) {
      return;
    }
    if (current.mode === 'day') {
      if (current.action === 'finish') {
        onFinishDay();
      } else {
        onResetDay();
      }
      return;
    }
    if (!current.group) {
      return;
    }
    const target = { id: current.group.id, exercises: toSetCountExercises(current.group) };
    if (current.action === 'finish') {
      finishActiveExercise(target);
    } else {
      resetActiveExercise(target);
    }
  };

  const confirmTexts = pending
    ? buildBottomActionConfirm(pending.action, pending.mode, {
        exerciseName: pending.group ? getGroupName(pending.group) : '',
        dayName,
      })
    : null;

  return {
    labels,
    requestFinish: () => request('finish'),
    requestReset: () => request('reset'),
    confirmTexts,
    confirm,
    cancel: () => setPending(null),
  };
};
