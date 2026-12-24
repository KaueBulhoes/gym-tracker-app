import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StatusBar, UIManager } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from 'styled-components/native';
import ConfirmModal from '../../../components/ConfirmModal';
import { useActiveExercise } from '../../../hooks/useActiveExercise';
import { useBottomActions } from '../../../hooks/useBottomActions';
import { useElapsedSeconds } from '../../../hooks/useElapsedSeconds';
import { useRestMinimizeTarget } from '../../../hooks/useRestMinimizeTarget';
import { useRestTimer } from '../../../hooks/useRestTimer';
import type { ActiveWorkoutScreenProps } from '../../../navigation/types';
import { useWorkoutStore } from '../../../stores/workoutStore';
import type { ExerciseWeight } from '../../../types/workout';
import {
    buildGroups,
    getGroupName,
    toSetCountExercises,
    toTimedGroup,
    type ExerciseGroup,
} from '../../../utils/exerciseGroups';
import { buildInitialWeights } from '../../../utils/weightInputs';
import ActiveWorkoutHeader from '../components/ActiveWorkoutHeader';
import ExerciseAccordionItem from '../components/ExerciseAccordionItem';
import RestTimerModal from '../components/RestTimerModal';
import WeightModal from '../components/WeightModal';
import WorkoutBottomControls from '../components/WorkoutBottomControls';
import {
    Container,
    Content,
    DaySubtitle,
    DayTitle,
    ScrollContent,
    WorkoutMetaSection,
} from './ActiveWorkoutScreen.styles';

if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const formatTime = (totalSeconds: number): string => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const buildUncheckSetMessage = (
    group: ExerciseGroup | undefined,
    setIndex: number | undefined,
): string => {
    if (!group || setIndex === undefined) {
        return '';
    }
    return `A série ${setIndex + 1} de ${getGroupName(group)} será desmarcada e o exercício volta a ficar em andamento.`;
};

const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({ route, navigation }) => {
    const { colors } = useTheme();
    const { planId, dayName } = route.params;
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();

    const plans = useWorkoutStore(state => state.plans);
    const sessions = useWorkoutStore(state => state.sessions);
    const activeWorkout = useWorkoutStore(state => state.activeWorkout);
    const ensureActiveWorkout = useWorkoutStore(state => state.ensureActiveWorkout);
    const setActiveExerciseWeight = useWorkoutStore(state => state.setActiveExerciseWeight);
    const pauseActiveWorkout = useWorkoutStore(state => state.pauseActiveWorkout);
    const resumeActiveWorkout = useWorkoutStore(state => state.resumeActiveWorkout);
    const cancelActiveWorkout = useWorkoutStore(state => state.cancelActiveWorkout);

    useEffect(() => {
        ensureActiveWorkout(planId, dayName);
    }, [dayName, ensureActiveWorkout, planId]);

    const currentPlanId = activeWorkout?.planId ?? planId;
    const currentDayName = activeWorkout?.dayName ?? dayName;

    const plan = plans.find(p => p.id === currentPlanId);
    const realDay = plan?.days.find(d => d.name === currentDayName);
    const exercises = useMemo(() => realDay?.exercises ?? [], [realDay]);
    const workoutDescription = realDay?.description?.trim() ?? '';

    const groups = useMemo(() => buildGroups(exercises), [exercises]);

    // Pre-fill weights (and note) from the last session of this plan+day.
    useEffect(() => {
        if (!activeWorkout || Object.keys(activeWorkout.exerciseWeights).length > 0) {
            return;
        }
        const lastSession = sessions.find(
            s => s.planId === currentPlanId && s.dayName === currentDayName,
        );
        buildInitialWeights(lastSession, exercises).forEach(weight => {
            setActiveExerciseWeight(
                weight.exerciseId,
                weight.exerciseName,
                weight.uniform,
                weight.weights,
                weight.note,
            );
        });
    }, [
        activeWorkout,
        currentDayName,
        currentPlanId,
        exercises,
        sessions,
        setActiveExerciseWeight,
    ]);

    const elapsedSeconds = useElapsedSeconds();
    const {
        remainingSeconds: restSeconds,
        isMinimized: isRestMinimized,
        startRest,
        skipRest,
        minimizeRest,
        expandRest,
    } = useRestTimer();
    const restTarget = useRestMinimizeTarget();
    const showRestBadge = isRestMinimized && restSeconds > 0;

    const getRestForGroup = (group: ExerciseGroup): number => {
        const exercise = group.exercises[0];
        if (exercise?.restSeconds) {
            return parseInt(exercise.restSeconds, 10) || 0;
        }
        if (realDay?.defaultRest && realDay.defaultRestSeconds) {
            return parseInt(realDay.defaultRestSeconds, 10) || 0;
        }
        return 0;
    };

    const accordion = useActiveExercise(groups, group => {
        const rest = getRestForGroup(group);
        if (rest > 0) {
            startRest(rest);
        }
    });
    const { exerciseTimer } = accordion;

    const [weightModalGroupId, setWeightModalGroupId] = useState<string | null>(null);
    const closeWeightModal = () => setWeightModalGroupId(null);

    const saveWeight = (weights: ExerciseWeight[]) => {
        weights.forEach(w => {
            setActiveExerciseWeight(w.exerciseId, w.exerciseName, w.uniform, w.weights, w.note);
        });
        closeWeightModal();
    };

    const handleFinish = () => {
        if (!activeWorkout) { return; }
        if (!activeWorkout.isPaused) {
            exerciseTimer.pause();
            pauseActiveWorkout();
        }
        navigation.navigate('WorkoutFeedback');
    };

    const handlePauseResume = () => {
        if (!activeWorkout) {
            return;
        }

        if (activeWorkout.isPaused) {
            exerciseTimer.resume();
            resumeActiveWorkout();
            return;
        }

        exerciseTimer.pause();
        pauseActiveWorkout();
    };

    const handleCancelWorkout = () => {
        cancelActiveWorkout();
        // popTo goes back to the Home already in the stack. `navigate` would
        // push a new Home (React Navigation 7) and keep this screen mounted
        // underneath, duplicating it (and its rest modal) on the next workout.
        navigation.popTo('Home');
    };

    const bottomActions = useBottomActions({
        groups,
        activeGroup: accordion.activeGroup,
        dayName: currentDayName,
        onFinishDay: handleFinish,
        onResetDay: handleCancelWorkout,
    });

    const weightModalGroup = groups.find(g => g.id === weightModalGroupId);
    const switchFromName = accordion.activeGroup ? getGroupName(accordion.activeGroup) : '';
    const switchToName = accordion.switchTarget ? getGroupName(accordion.switchTarget) : '';

    return (
        <Container>
            <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />

            <ActiveWorkoutHeader
                topInset={insets.top}
                elapsedLabel={formatTime(elapsedSeconds)}
                showRestBadge={showRestBadge}
                restSeconds={restSeconds}
                onExpandRest={expandRest}
                onBack={() => navigation.goBack()}
                onClockLayout={restTarget.onLayout}
            />

            <WorkoutMetaSection>
                <DayTitle numberOfLines={1}>{currentDayName}</DayTitle>
                {workoutDescription ? (
                    <DaySubtitle>{workoutDescription}</DaySubtitle>
                ) : null}
            </WorkoutMetaSection>

            <ScrollContent showsVerticalScrollIndicator={false}>
                <Content>
                    {groups.map(group => (
                        <ExerciseAccordionItem
                            key={group.id}
                            group={group}
                            isExpanded={accordion.expandedGroup === group.id}
                            playState={accordion.playStateOf(group)}
                            completedSets={activeWorkout?.completedSets ?? {}}
                            exerciseWeights={activeWorkout?.exerciseWeights ?? {}}
                            restSeconds={getRestForGroup(group)}
                            timer={exerciseTimer.getTimer(group.id)}
                            recordedSeconds={exerciseTimer.getRecorded(toTimedGroup(group))}
                            onToggleExpanded={() => accordion.toggleExpanded(group.id)}
                            onPlay={() => accordion.play(group)}
                            onToggleSet={(setIndex, totalSets) => accordion.toggleGroupSet(group, setIndex, totalSets)}
                            onOpenWeight={() => setWeightModalGroupId(group.id)}
                        />
                    ))}
                </Content>
            </ScrollContent>

            <WorkoutBottomControls
                bottomInset={insets.bottom}
                isPaused={activeWorkout?.isPaused ?? false}
                labels={bottomActions.labels}
                onPauseResume={handlePauseResume}
                onFinish={bottomActions.requestFinish}
                onReset={bottomActions.requestReset}
            />

            <RestTimerModal
                // Native modals render above every screen: only the focused
                // instance may show it.
                remainingSeconds={isFocused ? restSeconds : 0}
                isMinimized={isRestMinimized}
                minimizeTarget={restTarget.target}
                onSkip={skipRest}
                onMinimize={minimizeRest}
            />

            <WeightModal
                groupKey={weightModalGroup ? weightModalGroup.id : null}
                exercises={weightModalGroup ? toSetCountExercises(weightModalGroup) : []}
                existingWeights={activeWorkout?.exerciseWeights ?? {}}
                onSave={saveWeight}
                onClose={closeWeightModal}
            />

            <ConfirmModal
                visible={accordion.switchTarget !== undefined}
                title={`Você está fazendo ${switchFromName}`}
                message={`Parar e começar ${switchToName}? O tempo de ${switchFromName} fica pausado e as séries feitas continuam marcadas.`}
                confirmLabel={`Começar ${switchToName}`}
                onConfirm={accordion.confirmSwitch}
                onCancel={accordion.cancelSwitch}
            />

            <ConfirmModal
                visible={accordion.uncheckSet !== null && accordion.uncheckSetGroup !== undefined}
                title="Desmarcar série?"
                message={buildUncheckSetMessage(accordion.uncheckSetGroup, accordion.uncheckSet?.setIndex)}
                confirmLabel="Desmarcar"
                destructive
                onConfirm={accordion.confirmUncheckSet}
                onCancel={accordion.cancelUncheckSet}
            />

            <ConfirmModal
                visible={bottomActions.confirmTexts !== null}
                title={bottomActions.confirmTexts?.title ?? ''}
                message={bottomActions.confirmTexts?.message}
                confirmLabel={bottomActions.confirmTexts?.confirmLabel ?? ''}
                destructive={bottomActions.confirmTexts?.destructive}
                onConfirm={bottomActions.confirm}
                onCancel={bottomActions.cancel}
            />
        </Container>
    );
};

export default ActiveWorkoutScreen;
