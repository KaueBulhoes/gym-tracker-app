import styled from 'styled-components/native';
import { spacing, typography } from '../../constants';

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
  padding: ${spacing.xl}px;
  gap: ${spacing.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const ModalTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ModalMessage = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ActionsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
`;

// Both buttons center their label on both axes: long labels (e.g.
// "Finalizar exercício", "Começar Supino + Crucifixo") wrap to 2+ lines.
export const CancelButton = styled.Pressable`
  flex: 1;
  min-height: 48px;
  padding-vertical: ${spacing.sm}px;
  padding-horizontal: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
  align-items: center;
  justify-content: center;
`;

export const CancelButtonText = styled.Text`
  text-align: center;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral300};
`;

export const ConfirmButton = styled.Pressable<{ $destructive: boolean }>`
  flex: 1;
  min-height: 48px;
  padding-vertical: ${spacing.sm}px;
  padding-horizontal: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ $destructive, theme }) =>
    $destructive ? theme.colors.error : theme.colors.primary};
  align-items: center;
  justify-content: center;
`;

export const ConfirmButtonText = styled.Text<{ $destructive: boolean }>`
  text-align: center;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $destructive, theme }) =>
    $destructive ? theme.colors.onSecondary : theme.colors.textInverse};
`;
