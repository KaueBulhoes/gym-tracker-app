import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const BadgeButton = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xxs}px;
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: ${spacing.xs}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${spacing.buttonRadius}px;
`;

export const BadgeText = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.number.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
  font-variant: tabular-nums;
`;
