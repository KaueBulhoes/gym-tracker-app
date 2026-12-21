import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const ModalOverlay = styled.Pressable`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const ModalCard = styled.View`
  width: 300px;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.base}px;
  gap: ${spacing.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const Title = styled.Text`
  padding-right: ${spacing.xl}px;
  margin-bottom: ${spacing.xs}px;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const CloseButton = styled.Pressable`
  position: absolute;
  top: ${spacing.xs}px;
  right: ${spacing.xs}px;
  z-index: 1;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
`;

export const ToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const ToggleLabel = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  flex: 1;
`;

export const ExerciseTabsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.xs}px;
`;

export const ExerciseTabButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  padding-vertical: ${spacing.sm}px;
  padding-horizontal: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  border-width: 1px;
  border-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.neutral600};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : 'transparent'};
  align-items: center;
  justify-content: center;
`;

export const ExerciseTabText = styled.Text<{ $active: boolean }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.textInverse : theme.colors.textSecondary};
`;

export const WeightSetRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const WeightSetLabel = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  width: 55px;
`;

export const WeightInput = styled.TextInput`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.buttonRadius}px;
  padding-horizontal: ${spacing.md}px;
  padding-vertical: ${spacing.sm}px;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${typography.bodyBold.fontSize}px;
  text-align: center;
`;

export const WeightUnit = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral400};
  width: 24px;
`;

export const ActionsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
`;

export const CancelButton = styled.Pressable`
  flex: 1;
  height: 36px;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
  align-items: center;
`;

export const CancelButtonText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral300};
`;

export const SaveButton = styled.Pressable`
  flex: 1;
  height: 36px;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.primary};
  align-items: center;
`;

export const SaveButtonText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;
