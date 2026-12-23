import React, { useEffect, useMemo, useState } from 'react';
import { LayoutAnimation, Platform, StatusBar, UIManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import ConfirmModal from '../../../components/ConfirmModal';
import { spacing } from '../../../constants';
import { useElapsedSeconds } from '../../../hooks/useElapsedSeconds';
import { useExerciseTimer, type TimedGroup } from '../../../hooks/useExerciseTimer';
import { readExerciseTimers } from '../../../utils/exerciseTimer';
import { buildSetNoteItems, groupSetHasNote } from '../../../utils/setNotes';
import { useRestMinimizeTarget } from '../../../hooks/useRestMinimizeTarget';
import { useRestTimer } from '../../../hooks/useRestTimer';
import type { ActiveWorkoutScreenProps } from '../../../navigation/types';
import { useWorkoutStore } from '../../../stores/workoutStore';
import type { Exercise, ExerciseWeight } from '../../../types/workout';
import ExerciseTimerBadge from '../components/ExerciseTimerBadge';
import RestHeaderBadge from '../components/RestHeaderBadge';
import RestTimerModal from '../components/RestTimerModal';
import SetNotesList from '../components/SetNotesList';
import WeightModal from '../components/WeightModal';
import {
    BackButton,
    BottomControlButton,
    BottomControlText,
    BottomControlsRow,
    Checkbox,
    Container,
    Content,
    DaySubtitle,
    DayTitle,
    ExerciseAccordion,
    ExerciseBody,
    ExerciseHeader,
    ExerciseHeaderRight,
    ExerciseInfo,
    ExerciseMeta,
    ExerciseMetaRow,
    ExerciseName,
    Header,
    HeaderCenter,
    HeaderLeft,
    HeaderRight,
    HeaderRow,
    ScrollContent,
    SetCheckbox,
    SetRow,
    SetText,
    SetWeight,
    RestBadgeGhost,
    RestBadgeSlot,
    TimerText,
    WeightButton,
    WeightButtonLabel,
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

type SetInfo = { index: number; reps: string };

const buildSetList = (exercise: Exercise): SetInfo[] => {
    if (exercise.fixedReps) {
        const count = parseInt(exercise.sets, 10) || 1;
        return Array.from({ length: count }, (_, i) => ({ index: i, reps: exercise.reps }));
    }
    const list: SetInfo[] = [];
    for (const scheme of exercise.repSchemes ?? []) {
        const count = parseInt(scheme.sets, 10) || 1;
        for (let i = 0; i < count; i++) {
            list.push({ index: list.length, reps: scheme.reps });
        }
    }
    return list;
};

const buildSchemeLabel = (exercise: Exercise): string => {
    if (exercise.fixedReps) {
        return `${exercise.sets}x${exercise.reps}`;
    }
    return (exercise.repSchemes ?? []).map(s => `${s.sets}x${s.reps}`).join(' + ');
};

type ExerciseGroup = {
    id: string;
    isPair: boolean;
    exercises: Exercise[];
};

const buildGroups = (exercises: Exercise[]): ExerciseGroup[] => {
    const groups: ExerciseGroup[] = [];
    let i = 0;
    while (i < exercises.length) {
        const ex = exercises[i];
        const next = exercises[i + 1];
        if (ex.conjugatedId && next && next.id === ex.conjugatedId) {
            groups.push({ id: ex.id, isPair: true, exercises: [ex, next] });
            i += 2;
        } else {
            groups.push({ id: ex.id, isPair: false, exercises: [ex] });
            i += 1;
        }
    }
    return groups;
};

const isGroupCompleted = (
    group: ExerciseGroup,
    completedSets: Record<string, number[]>,
): boolean =>
    group.exercises.every(
        ex => (completedSets[ex.id] ?? []).length >= buildSetList(ex).length,
    );

const countGroupCompletedSets = (
    group: ExerciseGroup,
    completedSets: Record<string, number[]>,
): number =>
    group.exercises.reduce((sum, ex) => sum + (completedSets[ex.id] ?? []).length, 0);

const toTimedGroup = (group: ExerciseGroup): TimedGroup => ({
    id: group.id,
    exerciseIds: group.exercises.map(ex => ex.id),
});

type GroupSetRow = { index: number; reps: (string | null)[] };

const buildGroupSetList = (group: ExerciseGroup): GroupSetRow[] => {
    const lists = group.exercises.map(buildSetList);
    const maxLen = Math.max(...lists.map(l => l.length), 0);
    const rows: GroupSetRow[] = [];
    for (let i = 0; i < maxLen; i++) {
        rows.push({
            index: i,
            reps: lists.map(l => l[i]?.reps ?? null),
        });
    }
    return rows;
};

const buildGroupSchemeLabel = (group: ExerciseGroup): string => {
    if (!group.isPair) {
        return buildSchemeLabel(group.exercises[0]);
    }
    const [a, b] = group.exercises;
    if (a.fixedReps && b.fixedReps && a.sets === b.sets) {
        return `${a.sets}x ${a.reps} + ${b.reps}`;
    }
    return `${buildSchemeLabel(a)}  ·  ${buildSchemeLabel(b)}`;
};

type UncheckSetTarget = { groupId: string; setIndex: number };

const buildUncheckSetMessage = (
    group: ExerciseGroup | undefined,
    target: UncheckSetTarget | null,
): string => {
    if (!group || !target) {
        return '';
    }
    const name = group.exercises.map(e => e.name).join(' + ');
    return `A série ${target.setIndex + 1} de ${name} será desmarcada e o exercício volta a ficar em andamento.`;
};

const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({ route, navigation }) => {
    const { colors } = useTheme();
    const { planId, dayName } = route.params;
    const insets = useSafeAreaInsets();

    const plans = useWorkoutStore(state => state.plans);
    const sessions = useWorkoutStore(state => state.sessions);
    const activeWorkout = useWorkoutStore(state => state.activeWorkout);
    const ensureActiveWorkout = useWorkoutStore(state => state.ensureActiveWorkout);
    const toggleActiveSet = useWorkoutStore(state => state.toggleActiveSet);
    const toggleActiveExercise = useWorkoutStore(state => state.toggleActiveExercise);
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
    const exercises = realDay?.exercises ?? [];
    const workoutDescription = realDay?.description?.trim() ?? '';

    const groups = useMemo(() => buildGroups(exercises), [exercises]);

    // Pre-fill weights from last session of this plan+day
    const buildInitialWeights = (): Record<string, ExerciseWeight> => {
        const lastSession = sessions.find(
            s => s.planId === currentPlanId && s.dayName === currentDayName,
        );
        if (!lastSession) { return {}; }

        const initial: Record<string, ExerciseWeight> = {};
        for (const exercise of exercises) {
            const prev = lastSession.exerciseWeights.find(
                w => w.exerciseName === exercise.name,
            );
            if (prev) {
                initial[exercise.id] = {
                    exerciseId: exercise.id,
                    exerciseName: exercise.name,
                    uniform: prev.uniform,
                    weights: prev.weights,
                    notes: prev.notes,
                };
            }
        }
        return initial;
    };

    useEffect(() => {
        if (!activeWorkout) {
            return;
        }

        const hasStoredWeights = Object.keys(activeWorkout.exerciseWeights).length > 0;
        if (hasStoredWeights) {
            return;
        }

        const initial = buildInitialWeights();
        Object.values(initial).forEach(weight => {
            setActiveExerciseWeight(
                weight.exerciseId,
                weight.exerciseName,
                weight.uniform,
                weight.weights,
                weight.notes,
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

    const getRestForExercise = (exerciseId: string): number => {
        const exercise = exercises.find(e => e.id === exerciseId);
        if (exercise?.restSeconds) {
            return parseInt(exercise.restSeconds, 10) || 0;
        }
        if (realDay?.defaultRest && realDay.defaultRestSeconds) {
            return parseInt(realDay.defaultRestSeconds, 10) || 0;
        }
        return 0;
    };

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
                      completedSetCount: countGroupCompletedSets(
                          closingGroup,
                          activeWorkout?.completedSets ?? {},
                      ),
                  }
                : null,
            nextGroup ? toTimedGroup(nextGroup) : null,
            nextGroup ? isGroupDone(nextGroup) : false,
        );
    };

    const isSetCompleted = (exerciseId: string, setIndex: number) =>
        activeWorkout?.completedSets[exerciseId]?.includes(setIndex) ?? false;

    const isGroupSetCompleted = (group: ExerciseGroup, setIndex: number) => {
        const exercisesWithSet = group.exercises.filter(
            ex => setIndex < buildSetList(ex).length,
        );
        if (exercisesWithSet.length === 0) {
            return false;
        }
        return exercisesWithSet.every(ex => isSetCompleted(ex.id, setIndex));
    };

    const applyGroupSet = (targets: Exercise[], setIndex: number, target: boolean) => {
        targets.forEach(ex => {
            if (isSetCompleted(ex.id, setIndex) !== target) {
                toggleActiveSet(ex.id, setIndex, buildSetList(ex).length);
            }
        });
    };

    const toggleGroupSet = (group: ExerciseGroup, setIndex: number, totalSets: number) => {
        const exercisesWithSet = group.exercises.filter(
            ex => setIndex < buildSetList(ex).length,
        );
        if (exercisesWithSet.length === 0) {
            return;
        }
        const allDone = exercisesWithSet.every(ex => isSetCompleted(ex.id, setIndex));
        const target = !allDone;

        if (!target && isGroupDone(group)) {
            // Unchecking a set of a completed exercise reopens it: ask first (B3).
            setUncheckSet({ groupId: group.id, setIndex });
            return;
        }

        applyGroupSet(exercisesWithSet, setIndex, target);

        if (target && setIndex < totalSets - 1) {
            const rest = getRestForExercise(group.exercises[0].id);
            if (rest > 0) {
                startRest(rest);
            }
        }
    };

    const isExerciseDone = (exerciseId: string, totalSets: number) => {
        const done = activeWorkout?.completedSets[exerciseId] ?? [];
        return done.length >= totalSets;
    };

    const isGroupDone = (group: ExerciseGroup) =>
        isGroupCompleted(group, activeWorkout?.completedSets ?? {});

    // Keep timers consistent with the sets: record the time as soon as a
    // group is completed, and drop the timer of a collapsed group whose sets
    // were all unchecked (nothing in progress anymore).
    const completedSets = activeWorkout?.completedSets;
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
            const exDone = isExerciseDone(ex.id, setIndexes.length);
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

    const confirmUncheckSet = () => {
        const pending = uncheckSet;
        setUncheckSet(null);
        const group = groups.find(g => g.id === pending?.groupId);
        if (!pending || !group) {
            return;
        }
        // Only this set is unchecked (in both exercises of a pair); the
        // recorded time turns back into a running timer instead of being lost.
        const targets = group.exercises.filter(
            ex => pending.setIndex < buildSetList(ex).length,
        );
        applyGroupSet(targets, pending.setIndex, false);
        exerciseTimer.reopenGroup(toTimedGroup(group));
    };

    const getWeightForSet = (exerciseId: string, setIndex: number): string | null => {
        const w = activeWorkout?.exerciseWeights[exerciseId];
        if (!w) {
            return null;
        }
        if (w.uniform) {
            return w.weights[0] || null;
        }
        return w.weights[setIndex] || null;
    };

    const buildGroupWeightLabel = (group: ExerciseGroup, setIndex: number): string => {
        const values = group.exercises.map(ex => {
            if (setIndex >= buildSetList(ex).length) {
                return null;
            }
            return getWeightForSet(ex.id, setIndex);
        });
        if (values.every(v => !v)) {
            return '-';
        }
        return `${values.map(v => v ?? '-').join(' + ')} kg`;
    };

    const [weightModalGroupId, setWeightModalGroupId] = useState<string | null>(null);

    const openWeightModal = (group: ExerciseGroup) => {
        setWeightModalGroupId(group.id);
    };

    const closeWeightModal = () => {
        setWeightModalGroupId(null);
    };

    const saveWeight = (weights: ExerciseWeight[]) => {
        weights.forEach(w => {
            setActiveExerciseWeight(w.exerciseId, w.exerciseName, w.uniform, w.weights, w.notes);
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
        navigation.navigate('Home');
    };

    const weightModalGroup = groups.find(g => g.id === weightModalGroupId);
    const weightModalExercises = (weightModalGroup?.exercises ?? []).map(ex => ({
        id: ex.id,
        name: ex.name,
        totalSets: buildSetList(ex).length,
    }));
    const uncheckGroup = groups.find(g => g.id === uncheckGroupId);
    const uncheckSetGroup = groups.find(g => g.id === uncheckSet?.groupId);

    return (
        <Container>
            <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />

            <Header $topInset={insets.top}>
                <HeaderRow>
                    <HeaderLeft>
                        <BackButton
                            onPress={() => navigation.goBack()}
                            accessibilityLabel="Voltar"
                        >
                            <MaterialCommunityIcons name="arrow-left" size={22} color={colors.onSecondary} />
                        </BackButton>
                    </HeaderLeft>

                    <HeaderCenter>
                        {showRestBadge && (
                            // Invisible twin of the rest box: keeps the workout
                            // clock centered while the box sits on its right.
                            <RestBadgeGhost pointerEvents="none" importantForAccessibility="no-hide-descendants">
                                <RestHeaderBadge remainingSeconds={restSeconds} onPress={expandRest} />
                            </RestBadgeGhost>
                        )}
                        <TimerText
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.6}
                            onLayout={restTarget.onLayout}
                        >
                            {formatTime(elapsedSeconds)}
                        </TimerText>
                        {showRestBadge && (
                            <RestBadgeSlot>
                                <RestHeaderBadge remainingSeconds={restSeconds} onPress={expandRest} />
                            </RestBadgeSlot>
                        )}
                    </HeaderCenter>

                    <HeaderRight />
                </HeaderRow>
            </Header>

            <WorkoutMetaSection>
                <DayTitle numberOfLines={1}>{currentDayName}</DayTitle>
                {workoutDescription ? (
                    <DaySubtitle>{workoutDescription}</DaySubtitle>
                ) : null}
            </WorkoutMetaSection>

            <ScrollContent showsVerticalScrollIndicator={false}>
                <Content>
                    {groups.map(group => {
                        const setList = buildGroupSetList(group);
                        const schemeLabel = buildGroupSchemeLabel(group);
                        const done = isGroupDone(group);
                        const isExpanded = expandedGroup === group.id;
                        const groupName = group.exercises.map(e => e.name).join(' + ');

                        return (
                            <ExerciseAccordion
                                key={group.id}
                                $done={done}
                                onPress={() => toggleExpanded(group.id)}
                                accessibilityLabel={groupName}
                            >
                                <ExerciseHeader>
                                    <Checkbox
                                        $checked={done}
                                        onPress={() => toggleGroup(group)}
                                        accessibilityLabel={`Marcar ${groupName} como concluído`}
                                    >
                                        {done && (
                                            <MaterialCommunityIcons name="check" size={16} color={colors.textInverse} />
                                        )}
                                    </Checkbox>
                                    <ExerciseInfo>
                                        <ExerciseName $done={done}>{groupName}</ExerciseName>
                                        <ExerciseMetaRow>
                                            <ExerciseMeta>{schemeLabel}</ExerciseMeta>
                                            <ExerciseTimerBadge
                                                timer={exerciseTimer.getTimer(group.id)}
                                                recordedSeconds={exerciseTimer.getRecorded(toTimedGroup(group))}
                                            />
                                        </ExerciseMetaRow>
                                    </ExerciseInfo>
                                    <ExerciseHeaderRight>
                                        <WeightButton
                                            onPress={() => openWeightModal(group)}
                                            accessibilityLabel={`Carga de ${groupName}`}
                                        >
                                            <MaterialCommunityIcons
                                                name="weight-kilogram"
                                                size={spacing.iconSize.md}
                                                color={colors.primary}
                                            />
                                            <WeightButtonLabel>Carga</WeightButtonLabel>
                                        </WeightButton>
                                        <MaterialCommunityIcons
                                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                            size={spacing.iconSize.md}
                                            color={colors.neutral400}
                                        />
                                    </ExerciseHeaderRight>
                                </ExerciseHeader>

                                {isExpanded && (
                                    <ExerciseBody>
                                        {setList.map((set, setIdx) => {
                                            const checked = isGroupSetCompleted(group, set.index);
                                            const weightLabel = buildGroupWeightLabel(group, set.index);
                                            const rest = getRestForExercise(group.exercises[0].id);
                                            const isLastSet = setIdx === setList.length - 1;
                                            const repsLabel = set.reps
                                                .map(r => r ?? '-')
                                                .join(' + ');
                                            const showRest = rest > 0 && !isLastSet;
                                            const restA11y = showRest ? `, descanso de ${rest} segundos` : '';
                                            const hasNote = groupSetHasNote(group.exercises, activeWorkout?.exerciseWeights ?? {}, set.index);
                                            return (
                                                <SetRow
                                                    key={set.index}
                                                    onPress={() => toggleGroupSet(group, set.index, setList.length)}
                                                    accessibilityLabel={`Série ${set.index + 1} x ${repsLabel}${restA11y}${hasNote ? ', com observação' : ''}`}
                                                >
                                                    <SetCheckbox $checked={checked}>
                                                        {checked && (
                                                            <MaterialCommunityIcons name="check" size={12} color={colors.textInverse} />
                                                        )}
                                                    </SetCheckbox>
                                                    <SetText $checked={checked}>
                                                        Série {set.index + 1} x {repsLabel}
                                                        {showRest ? '  •  ' : ''}
                                                        {showRest && (
                                                            <MaterialCommunityIcons
                                                                name="timer-outline"
                                                                size={13}
                                                                color={checked ? colors.neutral400 : colors.text}
                                                            />
                                                        )}
                                                        {showRest ? ` ${rest}s` : ''}
                                                    </SetText>
                                                    <SetWeight $checked={checked}>
                                                        {hasNote && (
                                                            <MaterialCommunityIcons name="information-outline" size={13} color={colors.primary} />
                                                        )}
                                                        {hasNote ? ' ' : ''}
                                                        {weightLabel}
                                                    </SetWeight>
                                                </SetRow>
                                            );
                                        })}
                                        <SetNotesList items={buildSetNoteItems(group.exercises.map(ex => ({ id: ex.id, name: ex.name, totalSets: buildSetList(ex).length })), activeWorkout?.exerciseWeights ?? {})} />
                                    </ExerciseBody>
                                )}
                            </ExerciseAccordion>
                        );
                    })}
                </Content>
            </ScrollContent>

            <BottomControlsRow $bottomInset={insets.bottom}>
                <BottomControlButton
                    onPress={handlePauseResume}
                    $variant="neutral"
                    accessibilityLabel={activeWorkout?.isPaused ? 'Retomar treino' : 'Pausar treino'}
                >
                    <BottomControlText>
                        {activeWorkout?.isPaused ? 'Retomar' : 'Pause'}
                    </BottomControlText>
                </BottomControlButton>

                <BottomControlButton
                    onPress={handleFinish}
                    $variant="primary"
                    accessibilityLabel="Finalizar treino"
                >
                    <BottomControlText $variant="primary">Finalizar</BottomControlText>
                </BottomControlButton>

                <BottomControlButton
                    onPress={handleCancelWorkout}
                    $variant="danger"
                    accessibilityLabel="Zerar treino"
                >
                    <BottomControlText $variant="danger">Zerar</BottomControlText>
                </BottomControlButton>
            </BottomControlsRow>

            <RestTimerModal
                remainingSeconds={restSeconds}
                isMinimized={isRestMinimized}
                minimizeTarget={restTarget.target}
                onSkip={skipRest}
                onMinimize={minimizeRest}
            />

            <WeightModal
                groupKey={weightModalGroup ? weightModalGroup.id : null}
                exercises={weightModalExercises}
                existingWeights={activeWorkout?.exerciseWeights ?? {}}
                onSave={saveWeight}
                onClose={closeWeightModal}
            />

            <ConfirmModal
                visible={uncheckGroup !== undefined}
                title="Desmarcar exercício?"
                message="As séries marcadas e o tempo registrado serão descartados."
                confirmLabel="Desmarcar"
                destructive
                onConfirm={confirmUncheckGroup}
                onCancel={() => setUncheckGroupId(null)}
            />

            <ConfirmModal
                visible={uncheckSet !== null && uncheckSetGroup !== undefined}
                title="Desmarcar série?"
                message={buildUncheckSetMessage(uncheckSetGroup, uncheckSet)}
                confirmLabel="Desmarcar"
                destructive
                onConfirm={confirmUncheckSet}
                onCancel={() => setUncheckSet(null)}
            />
        </Container>
    );
};

export default ActiveWorkoutScreen;
