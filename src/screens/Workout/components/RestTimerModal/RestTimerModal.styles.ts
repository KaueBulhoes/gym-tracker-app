import { Animated } from 'react-native';
import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';
import { MINIMIZED_SCALE, type Point } from '../../../../utils/restDisplay';

// `progress`: 0 = card centered at full size, 1 = card shrunk into the
// header box. Animated values can only reach the view through `style`, so the
// interpolations live here (via attrs) instead of inline in the component.
interface AnimatedProgressProps {
  $progress: Animated.Value;
}

interface AnimatedCardProps extends AnimatedProgressProps {
  $offset: Point;
}

export const Overlay = styled(Animated.View).attrs<AnimatedProgressProps>(
  ({ $progress }) => ({
    style: {
      opacity: $progress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
    },
  }),
)<AnimatedProgressProps>`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const CardLayer = styled.View`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  justify-content: center;
  align-items: center;
`;

export const Card = styled(Animated.View).attrs<AnimatedCardProps>(
  ({ $progress, $offset }) => ({
    style: {
      transform: [
        {
          translateX: $progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, $offset.x],
          }),
        },
        {
          translateY: $progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, $offset.y],
          }),
        },
        {
          scale: $progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, MINIMIZED_SCALE],
          }),
        },
      ],
    },
  }),
)<AnimatedCardProps>`
  width: 240px;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.xl}px;
  align-items: center;
  gap: ${spacing.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const Title = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const Timer = styled.Text`
  font-size: 48px;
  font-weight: ${typography.number.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
  font-variant: tabular-nums;
`;

export const MinimizeButton = styled.Pressable`
  position: absolute;
  top: ${spacing.sm}px;
  right: ${spacing.sm}px;
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
`;

export const ActionButton = styled.Pressable`
  padding-horizontal: ${spacing.lg}px;
  padding-vertical: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
`;

export const ActionText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral300};
`;
