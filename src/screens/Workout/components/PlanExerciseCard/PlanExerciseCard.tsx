import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { spacing } from '../../../../constants';
import type { Exercise } from '../../../../types/workout';
import {
    Actions,
    Card,
    DropSetTag,
    DropSetTagText,
    IconButton,
    Meta,
    MetaRow,
    Name,
    Notes,
    TopRow,
    type CardVariant,
} from './PlanExerciseCard.styles';

interface PlanExerciseCardProps {
    exercise: Exercise;
    /** 'compact' = half of a conjugated pair (side by side). */
    variant?: CardVariant;
    onEdit: () => void;
    onRemove: () => void;
}

const buildSchemeLabel = (exercise: Exercise): string =>
    exercise.fixedReps
        ? `${exercise.sets}x${exercise.reps || '?'}`
        : (exercise.repSchemes ?? []).map(item => `${item.sets}x${item.reps}`).join(' + ');

/** Exercise of a workout day in the plan editor (WorkoutDayScreen). */
const PlanExerciseCard: React.FC<PlanExerciseCardProps> = ({
    exercise,
    variant = 'full',
    onEdit,
    onRemove,
}) => {
    const { colors } = useTheme();
    const compact = variant === 'compact';
    const metaParts = [
        buildSchemeLabel(exercise),
        exercise.loadKg ? `${exercise.loadKg}kg` : null,
        exercise.restSeconds ? `${exercise.restSeconds}s descanso` : null,
    ].filter((part): part is string => part !== null);

    const actions = (
        <Actions>
            <IconButton onPress={onEdit} accessibilityLabel={`Editar ${exercise.name}`}>
                <MaterialCommunityIcons name="pencil-outline" size={spacing.iconSize.sm} color={colors.secondary} />
            </IconButton>
            <IconButton onPress={onRemove} accessibilityLabel={`Remover ${exercise.name}`}>
                <MaterialCommunityIcons name="trash-can-outline" size={spacing.iconSize.sm} color={colors.error} />
            </IconButton>
        </Actions>
    );

    const dropSet = exercise.fixedReps ? null : (
        <DropSetTag>
            <DropSetTagText>drop set</DropSetTagText>
        </DropSetTag>
    );

    return (
        <Card $variant={variant}>
            <TopRow>
                <MaterialCommunityIcons name="dumbbell" size={spacing.iconSize.sm} color={colors.secondary} />
                {compact ? null : <Name $variant={variant}>{exercise.name}</Name>}
                {actions}
            </TopRow>

            {compact ? (
                <Name $variant={variant} numberOfLines={3}>
                    {exercise.name}
                </Name>
            ) : null}

            <MetaRow $variant={variant}>
                {compact ? (
                    metaParts.map(part => <Meta key={part}>{part}</Meta>)
                ) : (
                    <Meta>{metaParts.join(' · ')}</Meta>
                )}
                {dropSet}
            </MetaRow>

            {exercise.notes ? (
                <Notes numberOfLines={compact ? 2 : undefined}>{exercise.notes}</Notes>
            ) : null}
        </Card>
    );
};

export default PlanExerciseCard;
