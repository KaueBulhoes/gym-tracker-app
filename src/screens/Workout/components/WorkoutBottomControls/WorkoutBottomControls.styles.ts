import styled, { type DefaultTheme } from 'styled-components/native';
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
  padding-vertical: ${spacing.sm}px;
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

type Variant = 'neutral' | 'primary' | 'danger';

const textColor = ({ $variant, theme }: { $variant?: Variant; theme: DefaultTheme }) => {
  if ($variant === 'primary') {
    return theme.colors.textInverse;
  }
  if ($variant === 'danger') {
    return theme.colors.onSecondary;
  }
  return theme.colors.text;
};

export const BottomControlText = styled.Text<{ $variant?: Variant }>`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${textColor};
`;

/** Says what Finalizar/Zerar act on ("treino" or "exercício", F4). */
export const BottomControlSubtitle = styled.Text<{ $variant?: Variant }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${textColor};
  opacity: 0.85;
`;
