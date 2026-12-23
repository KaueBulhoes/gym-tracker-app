import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { spacing } from '../../../../constants';
import { CardButton, Label, Value, ValueRow } from './MonthlyTotalCard.styles';

interface MonthlyTotalCardProps {
    label: string;
    value: string;
    expanded: boolean;
    onPress: () => void;
}

/** "Treinos no mês" metric card; tapping it expands the check-in calendar. */
const MonthlyTotalCard: React.FC<MonthlyTotalCardProps> = ({ label, value, expanded, onPress }) => {
    const { colors } = useTheme();
    return (
        <CardButton
            $expanded={expanded}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Ocultar calendário de treinos do mês' : 'Exibir calendário de treinos do mês'}
            accessibilityHint={`${label}: ${value}`}
            accessibilityState={{ expanded }}
        >
            <Label>{label}</Label>
            <ValueRow>
                <Value>{value}</Value>
                <MaterialCommunityIcons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={spacing.iconSize.sm}
                    color={colors.textSecondary}
                />
            </ValueRow>
        </CardButton>
    );
};

export default MonthlyTotalCard;
