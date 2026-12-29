import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import type { AppStackParamList } from '../navigation/types';
import { useWorkoutStore } from '../stores/workoutStore';

type DayRef = { planId: string; dayName: string };

/**
 * Starts (or resumes) a workout day. With another day in progress it asks
 * first: `conflictModal` feeds ActiveWorkoutConflictModal. Shared by the
 * Home play button and the "Iniciar Treino" of WorkoutOverview (2026-12-29).
 */
export const useStartWorkout = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const activeWorkout = useWorkoutStore(state => state.activeWorkout);
  const cancelActiveWorkout = useWorkoutStore(state => state.cancelActiveWorkout);
  const [conflictDay, setConflictDay] = useState<DayRef | null>(null);

  const isActiveDay = (planId: string, dayName: string) =>
    activeWorkout?.planId === planId && activeWorkout?.dayName === dayName;

  const openActive = () => {
    if (activeWorkout) {
      navigation.navigate('ActiveWorkout', {
        planId: activeWorkout.planId,
        dayName: activeWorkout.dayName,
      });
    }
  };

  const start = (planId: string, dayName: string) => {
    if (activeWorkout && !isActiveDay(planId, dayName)) {
      setConflictDay({ planId, dayName });
      return;
    }
    if (activeWorkout) {
      openActive();
      return;
    }
    navigation.navigate('ActiveWorkout', { planId, dayName });
  };

  const resume = () => {
    setConflictDay(null);
    openActive();
  };

  const restart = () => {
    const target = conflictDay;
    setConflictDay(null);
    if (!target) {
      return;
    }
    cancelActiveWorkout();
    navigation.navigate('ActiveWorkout', target);
  };

  return {
    start,
    isActiveDay,
    conflictModal: {
      visible: conflictDay !== null,
      activeDayName: activeWorkout?.dayName ?? '',
      onResume: resume,
      onRestart: restart,
      onClose: () => setConflictDay(null),
    },
  };
};
