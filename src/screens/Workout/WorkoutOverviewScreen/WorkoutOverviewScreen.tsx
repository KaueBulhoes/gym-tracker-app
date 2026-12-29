import React from 'react';
import { StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import ActiveWorkoutConflictModal from '../../../components/ActiveWorkoutConflictModal';
import Button from '../../../components/Button';
import { useStartWorkout } from '../../../hooks/useStartWorkout';
import type { WorkoutOverviewScreenProps } from '../../../navigation/types';
import { useWorkoutStore } from '../../../stores/workoutStore';
import type { Exercise } from '../../../types/workout';
import {
    buildWorkoutDayStats,
    formatAverageDuration,
    formatLastWorkout,
} from '../../../utils/workoutDayStats';
import WorkoutStatsBar from '../components/WorkoutStatsBar';
import {
    BackButton,
    Container,
    DayCount,
    DayDescription,
    DayTitle,
    EmptyText,
    ExerciseIcon,
    ExerciseName,
    ExerciseRow,
    ExerciseScheme,
    ExercisesCard,
    ExerciseTexts,
    Header,
    HeaderTitle,
    Scroll,
    SectionTitle,
    SummaryCard,
} from './WorkoutOverviewScreen.styles';

const schemeLabel = (exercise: Exercise): string =>
    exercise.fixedReps
        ? `${exercise.sets} x ${exercise.reps}`
        : (exercise.repSchemes ?? []).map(s => `${s.sets} x ${s.reps}`).join(' + ');

/** Name of the exercise conjugated with this one (either side of the pair). */
const conjugatedWith = (exercises: Exercise[], index: number): string | null => {
    const exercise = exercises[index];
    const next = exercises[index + 1];
    const previous = exercises[index - 1];
    if (exercise.conjugatedId && next?.id === exercise.conjugatedId) {
        return next.name;
    }
    if (previous?.conjugatedId === exercise.id) {
        return previous.name;
    }
    return null;
};

/**
 * Overview of a workout day (2026-12-29), opened by the arrow of the day
 * card on the Home: summary, "Iniciar Treino", stats and the exercises.
 */
const WorkoutOverviewScreen: React.FC<WorkoutOverviewScreenProps> = ({ route, navigation }) => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const { planId, dayName } = route.params;
    const day = useWorkoutStore(state =>
        state.plans.find(p => p.id === planId)?.days.find(d => d.name === dayName),
    );
    const sessions = useWorkoutStore(state => state.sessions);
    const { start, isActiveDay, conflictModal } = useStartWorkout();

    const stats = buildWorkoutDayStats(sessions, planId, dayName);
    const exercises = day?.exercises ?? [];
    const count = exercises.length;

    return (
        <Container>
            <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />
            <Header $topInset={insets.top}>
                <BackButton onPress={() => navigation.goBack()} hitSlop={8} accessibilityLabel="Voltar">
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.onSecondary} />
                </BackButton>
                <HeaderTitle>Treino</HeaderTitle>
            </Header>

            {day ? (
                <Scroll showsVerticalScrollIndicator={false}>
                    <SummaryCard>
                        <DayTitle>{day.name}</DayTitle>
                        {day.description ? <DayDescription>{day.description}</DayDescription> : null}
                        <DayCount>
                            {count} {count === 1 ? 'exercício' : 'exercícios'}
                        </DayCount>
                    </SummaryCard>

                    <Button
                        title={isActiveDay(planId, dayName) ? 'Retomar treino' : 'Iniciar Treino'}
                        onPress={() => start(planId, dayName)}
                    />

                    <WorkoutStatsBar
                        items={[
                            { label: 'Concluído', value: `${stats.completedCount}×` },
                            { label: 'Tempo médio', value: formatAverageDuration(stats.averageSeconds) },
                            { label: 'Último treino', value: formatLastWorkout(stats.lastFinishedAt, new Date()) },
                        ]}
                    />

                    <SectionTitle>Exercícios</SectionTitle>
                    <ExercisesCard>
                        {exercises.map((exercise, index) => {
                            const pairName = conjugatedWith(exercises, index);
                            return (
                                <ExerciseRow key={exercise.id} $divider={index > 0}>
                                    <ExerciseIcon>
                                        <MaterialCommunityIcons name="dumbbell" size={18} color={colors.secondary} />
                                    </ExerciseIcon>
                                    <ExerciseTexts>
                                        <ExerciseName>{exercise.name}</ExerciseName>
                                        <ExerciseScheme>
                                            Séries: {schemeLabel(exercise)}
                                            {pairName ? `  ·  conjugado com ${pairName}` : ''}
                                        </ExerciseScheme>
                                    </ExerciseTexts>
                                </ExerciseRow>
                            );
                        })}
                    </ExercisesCard>
                </Scroll>
            ) : (
                <EmptyText>Treino não encontrado.</EmptyText>
            )}

            <ActiveWorkoutConflictModal {...conflictModal} />
        </Container>
    );
};

export default WorkoutOverviewScreen;
