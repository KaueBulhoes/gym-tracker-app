import { KeyboardAvoidingView } from 'react-native';
import styled from 'styled-components/native';
import { spacing, typography } from '../../../constants';

/** Shrinks above the keyboard so the form inputs and the list stay reachable (B1). */
export const Container = styled(KeyboardAvoidingView).attrs({ behavior: 'padding' as const })`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const Header = styled.View<{ $topInset: number }>`
  flex-direction: row;
  align-items: center;
  padding-horizontal: ${spacing.screenHorizontal}px;
  height: ${({ $topInset }) =>
    $topInset + spacing.headerTopGap + spacing.headerBodyHeight}px;
  padding-top: ${({ $topInset }) => $topInset + spacing.headerTopGap}px;
  padding-bottom: ${spacing.headerBottomPadding}px;
  background-color: ${({ theme }) => theme.colors.secondaryDark};
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.neutral600};
`;

export const BackButton = styled.Pressable`
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  background-color: rgba(255, 255, 255, 0.1);
  margin-right: ${spacing.md}px;
`;

export const HeaderTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.onSecondary};
  flex: 1;
`;

export const ScrollContent = styled.ScrollView``;

export const Content = styled.View`
  padding-horizontal: ${spacing.screenHorizontal}px;
  padding-top: ${spacing.lg}px;
  padding-bottom: ${spacing.xxxl}px;
  gap: ${spacing.md}px;
`;

/* Toggle Section */

export const ToggleSection = styled.View`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.cardPadding}px;
  gap: ${spacing.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const ToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const ToggleLabel = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.text};
  flex: 1;
  margin-right: ${spacing.md}px;
`;

export const RestInputWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const RestInput = styled.TextInput`
  width: 80px;
  height: 44px;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.inputRadius}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.secondary};
  padding-horizontal: ${spacing.md}px;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
  text-align: center;
`;

export const RestUnit = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/* Exercise Cards */

export const ExerciseCard = styled.View`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.cardPadding}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
  gap: ${spacing.xs}px;
`;

export const ExerciseItemRow = styled.View`
  flex-direction: row;
  align-items: stretch;
  gap: ${spacing.sm}px;
`;

export const ExerciseCardContainer = styled.View`
  flex: 1;
`;

export const ExerciseCardRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const ExerciseName = styled.Text`
  flex: 1;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ExerciseMetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const ExerciseMeta = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const DeleteButton = styled.Pressable`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
`;

/* Add Exercise Button */

export const AddExerciseButton = styled.Pressable`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: ${spacing.sm}px;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${spacing.cardRadius}px;
  padding-vertical: ${spacing.md}px;
  margin-top: ${spacing.sm}px;
`;

export const AddExerciseButtonText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;

/* Dialog / Modal */

export const Dialog = styled.View`
  width: 100%;
  max-height: 80%;
  flex-shrink: 1;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.lg}px;
  gap: ${spacing.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const DialogScroll = styled.ScrollView``;

export const DialogContent = styled.View`
  gap: ${spacing.sm}px;
  padding-bottom: ${spacing.sm}px;
`;

export const DialogTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${spacing.xs}px;
`;

export const DialogInput = styled.TextInput`
  height: 44px;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.inputRadius}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
  padding-horizontal: ${spacing.md}px;
  font-size: ${typography.body.fontSize}px;
  color: ${({ theme }) => theme.colors.text};
`;

export const DialogRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
`;

export const CancelButton = styled.Pressable`
  flex: 1;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.neutral500};
`;

export const CancelButtonText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ConfirmButton = styled.Pressable`
  flex: 2;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.primary};
`;

export const ConfirmButtonText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;

export const DialogInputDynamic = styled.TextInput`
  flex: 1;
  height: 44px;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.inputRadius}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
  padding-horizontal: ${spacing.md}px;
  font-size: ${typography.body.fontSize}px;
  color: ${({ theme }) => theme.colors.text};
`;

/* Dialog extras */

export const DialogInputGroup = styled.View`
  flex: 1;
  gap: ${spacing.xs}px;
`;

export const DialogLabel = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const DialogHalfRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
`;

export const SchemeList = styled.View`
  gap: ${spacing.sm}px;
`;

export const SchemeRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const SchemeFields = styled.View`
  flex: 1;
  flex-direction: row;
  gap: ${spacing.sm}px;
`;

export const SchemeActionButton = styled.Pressable<{
  $variant: 'add' | 'remove';
}>`
  width: 38px;
  height: 38px;
  border-radius: ${spacing.buttonRadius}px;
  align-items: center;
  justify-content: center;
  background-color: ${({ $variant, theme }) =>
    $variant === 'add' ? theme.colors.primary : theme.colors.backgroundInput};
  border-width: 1.5px;
  border-color: ${({ $variant, theme }) =>
    $variant === 'add' ? theme.colors.primary : theme.colors.neutral500};
`;

/* Conjugated connector */

export const ConjugatedRail = styled.View`
  width: 18px;
`;

export const ConjugatedSpacer = styled.View`
  flex: 1;
`;

export const ConjugatedHookTop = styled.View`
  flex: 1;
  align-self: stretch;
  border-style: dashed;
  border-color: ${({ theme }) => theme.colors.secondary};
  border-left-width: 2px;
  border-top-width: 2px;
  border-right-width: 0px;
  border-bottom-width: 0px;
`;

export const ConjugatedHookBottom = styled.View`
  flex: 1;
  align-self: stretch;
  border-style: dashed;
  border-color: ${({ theme }) => theme.colors.secondary};
  border-left-width: 2px;
  border-bottom-width: 2px;
  border-right-width: 0px;
  border-top-width: 0px;
`;

/* Exercise tags */

export const ExerciseTagsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.xs}px;
  flex-wrap: wrap;
`;

export const ExerciseTag = styled.View<{ $variant: 'dropset' | 'conjugated' }>`
  border-radius: 4px;
  padding-horizontal: ${spacing.xs}px;
  padding-vertical: ${spacing.xxs}px;
  background-color: ${({ $variant }) =>
    $variant === 'dropset'
      ? 'rgba(245, 158, 11, 0.15)'
      : 'rgba(139, 92, 246, 0.15)'};
  border-width: 1px;
  border-color: ${({ $variant, theme }) =>
    $variant === 'dropset' ? theme.colors.warning : theme.colors.secondary};
`;

export const ExerciseTagText = styled.Text<{
  $variant: 'dropset' | 'conjugated';
}>`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ $variant, theme }) =>
    $variant === 'dropset' ? theme.colors.warning : theme.colors.secondary};
`;

export const ExerciseNotesText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-style: italic;
`;
