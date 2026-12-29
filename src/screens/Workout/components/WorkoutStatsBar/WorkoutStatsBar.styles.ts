import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Bar = styled.View<{ $compact: boolean }>`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
  padding-vertical: ${({ $compact }) => ($compact ? spacing.sm : spacing.base)}px;
`;

export const Item = styled.View<{ $divider: boolean }>`
  flex: 1;
  align-items: center;
  gap: ${spacing.xxs}px;
  padding-horizontal: ${spacing.xs}px;
  border-left-width: ${({ $divider }) => ($divider ? 1 : 0)}px;
  border-left-color: ${({ theme }) => theme.colors.neutral600};
`;

export const Value = styled.Text`
  font-size: ${typography.numberSmall.fontSize}px;
  line-height: ${typography.numberSmall.lineHeight}px;
  font-weight: ${typography.numberSmall.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const Label = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;
