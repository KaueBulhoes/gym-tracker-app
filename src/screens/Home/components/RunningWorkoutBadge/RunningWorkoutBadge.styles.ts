import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/** Status on top, clock below. */
export const Badge = styled.View`
  align-items: center;
  gap: ${spacing.xxs}px;
  background-color: rgba(255, 214, 10, 0.15);
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: ${spacing.xxs}px;
  border-radius: ${spacing.buttonRadius}px;
`;

export const BadgeText = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ClockRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xxs}px;
`;

export const BadgeClock = styled(BadgeText)`
  font-variant: tabular-nums;
`;
