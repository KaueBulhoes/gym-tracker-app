import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const BottomControlsRow = styled.View<{ $bottomInset: number }>`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-horizontal: ${spacing.screenHorizontal}px;
  margin-bottom: ${({ $bottomInset }) => spacing.lg + $bottomInset}px;
`;

export const BottomControlButton = styled.Pressable<{
  $variant?: 'neutral' | 'primary' | 'danger';
  $disabled?: boolean;
}>`
  flex: 1;
  padding-vertical: ${spacing.md}px;
  border-radius: ${spacing.buttonRadius}px;
  align-items: center;
  justify-content: center;
  background-color: ${({ $variant, theme }) => {
    if ($variant === 'primary') {
      return theme.colors.primary;
    }
    if ($variant === 'danger') {
      return theme.colors.error;
    }
    return theme.colors.backgroundHighlight;
  }};
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
`;

export const BottomControlText = styled.Text<{
  $variant?: 'neutral' | 'primary' | 'danger';
}>`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $variant, theme }) => {
    if ($variant === 'primary') {
      return theme.colors.textInverse;
    }
    if ($variant === 'danger') {
      return theme.colors.onSecondary;
    }
    return theme.colors.text;
  }};
`;
