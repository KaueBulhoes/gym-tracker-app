import React from 'react';
import { Switch } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { Description, Label, Row, Texts } from './SettingSwitchRow.styles';

interface SettingSwitchRowProps {
    icon: string;
    label: string;
    description?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
}

/** One on/off option of the Settings screen (icon, label, optional hint, switch). */
const SettingSwitchRow: React.FC<SettingSwitchRowProps> = ({
    icon,
    label,
    description,
    value,
    onValueChange,
}) => {
    const { colors } = useTheme();

    return (
        <Row>
            <MaterialCommunityIcons name={icon} size={22} color={colors.text} />
            <Texts>
                <Label>{label}</Label>
                {description ? <Description>{description}</Description> : null}
            </Texts>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: colors.neutral600, true: colors.primary }}
                thumbColor={colors.onSecondary}
                accessibilityLabel={label}
                accessibilityHint={description}
            />
        </Row>
    );
};

export default SettingSwitchRow;
