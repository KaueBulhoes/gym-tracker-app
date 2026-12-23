import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { SetCheckbox, SetRow, SetText, SetWeight } from './ExerciseSetRow.styles';

interface ExerciseSetRowProps {
    /** Zero-based set index. */
    setIndex: number;
    /** Reps per exercise of the group (null = that exercise has no such set). */
    reps: (string | null)[];
    checked: boolean;
    weightLabel: string;
    /** Rest after this set in seconds (0 = none shown). */
    restSeconds: number;
    hasNote: boolean;
    onPress: () => void;
}

const ExerciseSetRow: React.FC<ExerciseSetRowProps> = ({
    setIndex,
    reps,
    checked,
    weightLabel,
    restSeconds,
    hasNote,
    onPress,
}) => {
    const { colors } = useTheme();
    const repsLabel = reps.map(r => r ?? '-').join(' + ');
    const showRest = restSeconds > 0;
    const restA11y = showRest ? `, descanso de ${restSeconds} segundos` : '';

    return (
        <SetRow
            onPress={onPress}
            accessibilityLabel={`Série ${setIndex + 1} x ${repsLabel}${restA11y}${hasNote ? ', com observação' : ''}`}
        >
            <SetCheckbox $checked={checked}>
                {checked && (
                    <MaterialCommunityIcons name="check" size={12} color={colors.textInverse} />
                )}
            </SetCheckbox>
            <SetText $checked={checked}>
                Série {setIndex + 1} x {repsLabel}
                {showRest ? '  •  ' : ''}
                {showRest && (
                    <MaterialCommunityIcons
                        name="timer-outline"
                        size={13}
                        color={checked ? colors.neutral400 : colors.text}
                    />
                )}
                {showRest ? ` ${restSeconds}s` : ''}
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
};

export default ExerciseSetRow;
