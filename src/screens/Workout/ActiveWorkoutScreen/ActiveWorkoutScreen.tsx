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
import type { Exercise, ExerciseWeight } from '../../../types/workout';
import {
    buildGroups,
    countGroupSets,
    getGroupName,
    toTimedGroup,
    type ExerciseGroup,
} from '../../../utils/exerciseGroups';
import { applySetOverride, getSetRest, toWeightModalExercises } from '../../../utils/setOverrides';
import { formatClock } from '../../../utils/workoutTimer';
import { computeWorkoutProgress, formatVolume } from '../../../utils/workoutProgress';
import { buildInitialWeights } from '../../../utils/weightInputs';
import ActiveWorkoutHeader from '../components/ActiveWorkoutHeader';
import ExerciseAccordionItem from '../components/ExerciseAccordionItem';
import RestTimerModal from '../components/RestTimerModal';
import WeightModal from '../components/WeightModal';
import WorkoutBottomControls from '../components/WorkoutBottomControls';
import WorkoutStatsBar from '../components/WorkoutStatsBar';
import {
    Container,
    Content,
    ProgressSection,
    ScrollContent,
} from './ActiveWorkoutScreen.styles';

if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const buildUncheckSetMessage = (
    group: ExerciseGroup | undefined,
    setIndex: number | undefined,
): string => {
    if (!group || setIndex === undefined) {
        return '';
    }
    const last = countGroupSets(group);
    const sets = setIndex + 1 >= last
        ? `A série ${setIndex + 1} de ${getGroupName(group)} será desmarcada`
        : `As séries ${setIndex + 1} a ${last} de ${getGroupName(group)} serão desmarcadas`;
    return `${sets} e o exercício volta a ficar em andamento.`;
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

    const exerciseWeights = useMemo(
        () => activeWorkout?.exerciseWeights ?? {},
        [activeWorkout?.exerciseWeights],
    );
    // Sets added/removed in the weight modal apply to this session only.
    const sessionExercises = useMemo(
        () => exercises.map(ex => applySetOverride(ex, exerciseWeights[ex.id])),
        [exercises, exerciseWeights],
    );
    const groups = useMemo(() => buildGroups(sessionExercises), [sessionExercises]);
    const completedSets = useMemo(
        () => activeWorkout?.completedSets ?? {},
        [activeWorkout?.completedSets],
    );
    const progress = useMemo(
        () => computeWorkoutProgress(sessionExercises, completedSets, exerciseWeights),
        [completedSets, exerciseWeights, sessionExercises],
    );

    // Pre-fill weights (and note) from the last session of this plan+day.
    useEffect(() => {
        if (!activeWorkout || Object.keys(activeWorkout.exerciseWeights).length > 0) {
            return;
        }
        const lastSession = sessions.find(
            s => s.planId === currentPlanId && s.dayName === currentDayName,
        );
        buildInitialWeights(lastSession, exercises).forEach(weight => {
            setActiveExerciseWeight(weight);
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

    /** Rest the plan gives every set of the exercise ('' = none). */
    const defaultRestOf = (exercise: Exercise): string => {
        if (exercise.restSeconds) {
            return exercise.restSeconds;
        }
        return realDay?.defaultRest ? realDay.defaultRestSeconds : '';
    };

    const restForSet = (group: ExerciseGroup, setIndex: number): number =>
        getSetRest(group, exerciseWeights, setIndex, defaultRestOf);

    const accordion = useActiveExercise(groups, (group, setIndex) => {
        const rest = restForSet(group, setIndex);
        if (rest > 0) {
            startRest(rest);
        }
    });
    const { exerciseTimer } = accordion;

    const [weightModalGroupId, setWeightModalGroupId] = useState<string | null>(null);
    const closeWeightModal = () => setWeightModalGroupId(null);

    const saveWeight = (
        weights: ExerciseWeight[],
        setSources: Record<string, (number | null)[]>,
    ) => {
        weights.forEach(w => {
            setActiveExerciseWeight(w, setSources[w.exerciseId]);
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
                title={currentDayName}
                description={workoutDescription}
                elapsedLabel={formatClock(elapsedSeconds)}
                showRestBadge={showRestBadge}
                restSeconds={restSeconds}
                onExpandRest={expandRest}
                onBack={() => navigation.goBack()}
                onClockLayout={restTarget.onLayout}
            />

            <ProgressSection>
                <WorkoutStatsBar
                    compact
                    items={[
                        { label: 'Volume', value: formatVolume(progress.volumeKg) },
                        { label: 'Séries', value: `${progress.completedSets}/${progress.totalSets}` },
                    ]}
                />
            </ProgressSection>

            <ScrollContent showsVerticalScrollIndicator={false}>
                <Content>
                    {groups.map(group => (
                        <ExerciseAccordionItem
                            key={group.id}
                            group={group}
                            isExpanded={accordion.expandedGroup === group.id}
                            playState={accordion.playStateOf(group)}
                            completedSets={completedSets}
                            exerciseWeights={exerciseWeights}
                            restForSet={setIndex => restForSet(group, setIndex)}
                            timer={exerciseTimer.getTimer(group.id)}
                            recordedSeconds={exerciseTimer.getRecorded(toTimedGroup(group))}
                            onToggleExpanded={() => accordion.toggleExpanded(group.id)}
                            onPlay={() => accordion.play(group)}
                            onToggleSet={setIndex => accordion.toggleGroupSet(group, setIndex)}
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
                exercises={
                    weightModalGroup
                        ? toWeightModalExercises(weightModalGroup, exercises, defaultRestOf)
                        : []
                }
                existingWeights={exerciseWeights}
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
                title={
                    accordion.uncheckSetGroup &&
                    accordion.uncheckSet &&
                    accordion.uncheckSet.setIndex + 1 < countGroupSets(accordion.uncheckSetGroup)
                        ? 'Desmarcar séries?'
                        : 'Desmarcar série?'
                }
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
