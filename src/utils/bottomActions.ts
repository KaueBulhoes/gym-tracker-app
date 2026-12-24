/**
 * F4 (2026-12-23): the "Finalizar" and "Zerar" buttons act on the active
 * exercise when there is one, otherwise on the whole day. "Pause" is always global.
 */

export type BottomActionMode = 'day' | 'exercise';
export type BottomAction = 'finish' | 'reset';

export type BottomButtonLabel = {
  title: string;
  subtitle: string;
  accessibilityLabel: string;
};

export type BottomActionConfirm = {
  title: string;
  message: string;
  confirmLabel: string;
  destructive: boolean;
};

/** "exercise" only when the active id points to a group of the current day. */
export const getBottomActionMode = (
  activeGroupId: string | null | undefined,
  groupIds: string[],
): BottomActionMode =>
  activeGroupId && groupIds.includes(activeGroupId) ? 'exercise' : 'day';

export const getBottomButtonLabels = (
  mode: BottomActionMode,
  exerciseName: string,
): Record<BottomAction, BottomButtonLabel> => {
  if (mode === 'exercise') {
    return {
      finish: {
        title: 'Finalizar',
        subtitle: 'exercício',
        accessibilityLabel: `Finalizar exercício ${exerciseName}`,
      },
      reset: {
        title: 'Zerar',
        subtitle: 'exercício',
        accessibilityLabel: `Zerar exercício ${exerciseName}`,
      },
    };
  }
  return {
    finish: { title: 'Finalizar', subtitle: 'treino', accessibilityLabel: 'Finalizar treino' },
    reset: { title: 'Zerar', subtitle: 'treino', accessibilityLabel: 'Zerar treino' },
  };
};

/** Texts of the single confirmation modal, naming the exercise or the day. */
export const buildBottomActionConfirm = (
  action: BottomAction,
  mode: BottomActionMode,
  names: { exerciseName: string; dayName: string },
): BottomActionConfirm => {
  if (mode === 'exercise') {
    return action === 'finish'
      ? {
          title: `Finalizar ${names.exerciseName}?`,
          message: 'As séries que faltam serão marcadas como feitas.',
          confirmLabel: 'Finalizar exercício',
          destructive: false,
        }
      : {
          title: `Zerar ${names.exerciseName}?`,
          message: 'As séries e o tempo deste exercício serão descartados. O resto do treino continua.',
          confirmLabel: 'Zerar exercício',
          destructive: true,
        };
  }
  return action === 'finish'
    ? {
        title: `Finalizar o treino de ${names.dayName}?`,
        message: 'Você vai para a avaliação do treino.',
        confirmLabel: 'Finalizar treino',
        destructive: false,
      }
    : {
        title: `Zerar o treino de ${names.dayName}?`,
        message: 'Todas as séries, cargas marcadas e tempos de hoje serão descartados.',
        confirmLabel: 'Zerar treino',
        destructive: true,
      };
};
