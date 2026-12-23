import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Container = styled.View`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
  padding: ${spacing.md}px;
  gap: ${spacing.xs}px;
`;

export const HeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${spacing.xs}px;
`;

export const MonthTitle = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ArrowButton = styled.Pressable<{ $disabled: boolean }>`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  opacity: ${({ $disabled }) => ($disabled ? 0.3 : 1)};
`;

export const WeekRow = styled.View`
  flex-direction: row;
`;

export const WeekdayText = styled.Text`
  flex: 1;
  text-align: center;
  font-size: ${typography.small.fontSize}px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Summary = styled.Text`
  margin-top: ${spacing.xs}px;
  text-align: center;
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;
