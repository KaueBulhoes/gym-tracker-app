import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { formatRestClock } from '../../../../utils/restDisplay';
import { BadgeButton, BadgeText } from './RestHeaderBadge.styles';

interface RestHeaderBadgeProps {
  remainingSeconds: number;
  onPress: () => void;
}

/** Minimized rest countdown shown next to the workout timer (F2). */
const RestHeaderBadge: React.FC<RestHeaderBadgeProps> = ({
  remainingSeconds,
  onPress,
}) => {
  const { colors } = useTheme();

  return (
    <BadgeButton
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Descanso minimizado, ${remainingSeconds} segundos restantes. Toque para abrir`}
    >
      <MaterialCommunityIcons name="timer-outline" size={14} color={colors.primary} />
      <BadgeText numberOfLines={1} maxFontSizeMultiplier={1.2}>{formatRestClock(remainingSeconds)}</BadgeText>
    </BadgeButton>
  );
};

export default RestHeaderBadge;
