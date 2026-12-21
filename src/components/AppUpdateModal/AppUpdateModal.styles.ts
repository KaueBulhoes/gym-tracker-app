import styled from 'styled-components/native';
import { spacing, typography } from '../../constants';

export const ModalOverlay = styled.Pressable`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: ${spacing.lg}px;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const ModalCard = styled.View`
  width: 100%;
  max-width: 340px;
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

export const VersionText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ModalMessage = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const NotesScroll = styled.ScrollView`
  max-height: 180px;
`;

export const ErrorText = styled.Text`
  font-size: ${typography.body.fontSize}px;
  color: ${({ theme }) => theme.colors.error};
`;

export const ActionsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
`;

export const LaterButton = styled.Pressable`
  flex: 1;
  padding-vertical: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
  align-items: center;
`;

export const LaterButtonText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral300};
`;

export const UpdateButton = styled.Pressable`
  flex: 1;
  padding-vertical: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.primary};
  align-items: center;
`;

export const UpdateButtonText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;
