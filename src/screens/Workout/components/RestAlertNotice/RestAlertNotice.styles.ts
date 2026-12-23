import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/** Narrow card (240px): message row on top, "Ajustar" below. */
export const Container = styled.View`
  width: 100%;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
  padding: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.warning};
`;

export const TopRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: ${spacing.xs}px;
`;

export const Message = styled.Text`
  flex: 1;
  font-size: ${typography.caption.fontSize}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const FixButton = styled.Pressable`
  align-self: center;
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: ${spacing.xs}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.primary};
`;

export const FixText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;

export const DismissButton = styled.Pressable`
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
`;
