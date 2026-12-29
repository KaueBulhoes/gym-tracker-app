import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Row = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.md}px;
  padding: ${spacing.md}px;
  border-radius: ${spacing.cardRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
`;

export const Texts = styled.View`
  flex: 1;
  gap: ${spacing.xxs}px;
`;

export const Label = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const Description = styled.Text`
  font-size: ${typography.small.fontSize}px;
  line-height: ${typography.small.lineHeight}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;
