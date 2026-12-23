import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const ExerciseAccordion = styled.Pressable<{ $done: boolean }>`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
  border-color: ${({ $done, theme }) =>
    $done ? theme.colors.success : theme.colors.neutral600};
  overflow: hidden;
`;

export const ExerciseHeader = styled.View`
  flex-direction: row;
  align-items: center;
  padding: ${spacing.cardPadding}px;
`;

export const Checkbox = styled.Pressable<{ $checked: boolean }>`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border-width: 2px;
  border-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : theme.colors.neutral500};
  background-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : 'transparent'};
  align-items: center;
  justify-content: center;
  margin-right: ${spacing.md}px;
`;

export const ExerciseInfo = styled.View`
  flex: 1;
`;

export const ExerciseName = styled.Text<{ $done: boolean }>`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $done, theme }) =>
    $done ? theme.colors.success : theme.colors.text};
`;

export const ExerciseMetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xxs}px;
`;

export const ExerciseMeta = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ExerciseHeaderRight = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const WeightButton = styled.Pressable`
  align-items: center;
  justify-content: center;
  gap: 2px;
  margin-right: 10px;
`;

export const WeightButtonLabel = styled.Text`
  font-size: 10px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ExerciseBody = styled.View`
  padding-horizontal: ${spacing.cardPadding}px;
  padding-bottom: ${spacing.cardPadding}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.neutral600};
  gap: ${spacing.xs}px;
  padding-top: ${spacing.sm}px;
`;
