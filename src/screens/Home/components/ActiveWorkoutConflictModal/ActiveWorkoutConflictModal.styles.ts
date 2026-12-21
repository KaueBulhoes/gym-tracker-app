import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Overlay = styled.Pressable`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding-horizontal: ${spacing.screenHorizontal}px;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const Card = styled.View`
  width: 100%;
  max-width: 340px;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${spacing.xl}px;
  gap: ${spacing.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const HeaderRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: ${spacing.sm}px;
`;

export const Message = styled.Text`
  flex: 1;
  font-size: ${typography.body.fontSize}px;
  color: ${({ theme }) => theme.colors.text};
`;

export const DayName = styled.Text`
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const CloseButton = styled.Pressable`
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
`;
