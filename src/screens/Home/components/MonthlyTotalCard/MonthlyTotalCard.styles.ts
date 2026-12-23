import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

// Same look as HomeScreen's MetricCard, but pressable (expands the calendar).
export const CardButton = styled.Pressable<{ $expanded: boolean }>`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
  border-color: ${({ $expanded, theme }) =>
    $expanded ? theme.colors.primary : theme.colors.neutral600};
  padding: ${spacing.md}px;
  min-height: 64px;
  align-items: center;
  justify-content: center;
  gap: ${spacing.xxs}px;
`;

export const Label = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ValueRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xxs}px;
`;

export const Value = styled.Text`
  font-size: ${typography.numberSmall.fontSize}px;
  font-weight: ${typography.numberSmall.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;
