import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

// Mesmo padrão do modal de detalhes da ficha (WorkoutPlansScreen).

export const ModalOverlay = styled.Pressable`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.overlay};
  justify-content: center;
  align-items: center;
`;

export const ModalCard = styled.View`
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.xl}px;
  width: 90%;
  max-height: 80%;
`;

export const ModalTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ModalSubtitle = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: ${spacing.xs}px;
  margin-bottom: ${spacing.md}px;
`;

// Ocupa o espaço restante do cartão (instruções podem ser longas).
export const ModalScroll = styled.ScrollView`
  flex-shrink: 1;
`;

export const ModalSectionTitle = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
  margin-top: ${spacing.md}px;
  margin-bottom: ${spacing.xs}px;
`;

export const ModalItemRow = styled.View`
  flex-direction: row;
  padding-left: ${spacing.md}px;
  margin-top: ${spacing.xxs}px;
`;

export const ModalItemMarker = styled.Text`
  min-width: 20px;
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ModalItemText = styled.Text`
  flex: 1;
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const SourceLink = styled.Pressable`
  margin-top: ${spacing.lg}px;
  padding-vertical: ${spacing.xs}px;
`;

export const SourceText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-decoration-line: underline;
`;
