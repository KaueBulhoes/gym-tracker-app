import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { Cell, CellInput, DeleteButton, Row, SetNumber, Unit } from './SetGridRow.styles';

interface SetGridRowProps {
    /** Zero-based set index. */
    index: number;
    weight: string;
    rest: string;
    /** The last remaining set cannot be removed. */
    canDelete: boolean;
    onChangeWeight: (text: string) => void;
    onChangeRest: (text: string) => void;
    onDelete: () => void;
}

const SetGridRow: React.FC<SetGridRowProps> = ({
    index,
    weight,
    rest,
    canDelete,
    onChangeWeight,
    onChangeRest,
    onDelete,
}) => {
    const { colors } = useTheme();
    const setLabel = `série ${index + 1}`;

    return (
        <Row>
            <SetNumber accessibilityLabel={`Série ${index + 1}`}>{index + 1}</SetNumber>
            <Cell>
                <CellInput
                    value={weight}
                    onChangeText={onChangeWeight}
                    placeholder="0"
                    placeholderTextColor={colors.neutral500}
                    keyboardType="decimal-pad"
                    maxLength={6}
                    selectTextOnFocus
                    accessibilityLabel={`Carga da ${setLabel} em quilos`}
                />
                <Unit>kg</Unit>
            </Cell>
            <Cell>
                <CellInput
                    value={rest}
                    onChangeText={onChangeRest}
                    placeholder="0"
                    placeholderTextColor={colors.neutral500}
                    keyboardType="number-pad"
                    maxLength={4}
                    selectTextOnFocus
                    accessibilityLabel={`Descanso após a ${setLabel} em segundos`}
                />
                <Unit>s</Unit>
            </Cell>
            <DeleteButton
                $disabled={!canDelete}
                disabled={!canDelete}
                onPress={onDelete}
                hitSlop={4}
                accessibilityRole="button"
                accessibilityLabel={`Excluir ${setLabel}`}
                accessibilityState={{ disabled: !canDelete }}
            >
                <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.error} />
            </DeleteButton>
        </Row>
    );
};

export default SetGridRow;
