import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/** Status on top, clock below; green like the running day card. */
export const Badge = styled.View`
  align-items: center;
  gap: ${spacing.xxs}px;
  background-color: rgba(34, 197, 94, 0.15);
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: ${spacing.xxs}px;
  border-radius: ${spacing.buttonRadius}px;
`;

export const BadgeText = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.success};
`;

export const BadgeClock = styled(BadgeText)`
  font-variant: tabular-nums;
`;
