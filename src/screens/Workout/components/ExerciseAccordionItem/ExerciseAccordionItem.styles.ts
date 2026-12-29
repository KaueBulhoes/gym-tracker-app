import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const ExerciseAccordion = styled.Pressable<{ $done: boolean; $active: boolean }>`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: ${({ $active }) => ($active ? 2 : 1)}px;
  border-color: ${({ $done, $active, theme }) => {
    if ($done) {
      return theme.colors.success;
    }
    return $active ? theme.colors.primary : theme.colors.neutral600;
  }};
  overflow: hidden;
`;

export const ExerciseHeader = styled.View`
  flex-direction: row;
  align-items: center;
  padding: ${spacing.cardPadding}px;
`;

/** Play button (F3) and the non-interactive done mark share the same slot. */
export const PlayButton = styled.Pressable`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  margin-right: ${spacing.sm}px;
`;

export const DoneMark = styled.View`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  margin-right: ${spacing.sm}px;
`;

export const ExerciseInfo = styled.View`
  flex: 1;
  margin-right: ${spacing.xs}px;
`;

export const ExerciseName = styled.Text<{ $done: boolean }>`
  font-size: ${typography.bodyBold.fontSize}px;
  line-height: ${typography.bodyBold.lineHeight}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $done, theme }) =>
    $done ? theme.colors.success : theme.colors.text};
`;

export const ExerciseMetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  height: ${typography.caption.lineHeight}px;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xxs}px;
`;

export const ExerciseMeta = styled.Text`
  flex-shrink: 1;
  font-size: ${typography.caption.fontSize}px;
  line-height: ${typography.caption.lineHeight}px;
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
  padding-vertical: ${spacing.xs}px;
  padding-horizontal: ${spacing.sm}px;
  margin-right: ${spacing.xs}px;
`;

export const WeightButtonLabel = styled.Text`
  font-size: ${typography.caption.fontSize}px;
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
