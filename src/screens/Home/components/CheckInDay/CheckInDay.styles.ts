import styled, { css } from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export type TooltipAlign = 'start' | 'center' | 'end';

const TOOLTIP_WIDTH = 160;

export const Cell = styled.View<{ $raised: boolean }>`
  flex: 1;
  height: 38px;
  align-items: center;
  justify-content: center;
  z-index: ${({ $raised }) => ($raised ? 10 : 0)};
  elevation: ${({ $raised }) => ($raised ? 10 : 0)};
`;

export const DayButton = styled.Pressable<{
  $trained: boolean;
  $today: boolean;
  $future: boolean;
}>`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  align-items: center;
  justify-content: center;
  border-width: ${({ $today }) => ($today ? 2 : 0)}px;
  border-color: ${({ $trained, theme }) =>
    $trained ? theme.colors.text : theme.colors.primary};
  background-color: ${({ $trained, theme }) =>
    $trained ? theme.colors.primary : 'transparent'};
  opacity: ${({ $future }) => ($future ? 0.35 : 1)};
`;

export const DayText = styled.Text<{ $trained: boolean }>`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${({ $trained }) => ($trained ? '700' : '400')};
  color: ${({ $trained, theme }) =>
    $trained ? theme.colors.textInverse : theme.colors.text};
`;

export const TooltipWrapper = styled.View<{ $align: TooltipAlign }>`
  position: absolute;
  bottom: 38px;
  width: ${TOOLTIP_WIDTH}px;
  ${({ $align }) => {
    if ($align === 'start') {
      return css`
        left: 0;
        align-items: flex-start;
      `;
    }
    if ($align === 'end') {
      return css`
        right: 0;
        align-items: flex-end;
      `;
    }
    return css`
      left: 50%;
      margin-left: -${TOOLTIP_WIDTH / 2}px;
      align-items: center;
    `;
  }}
`;

export const TooltipBubble = styled.View`
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: ${spacing.xs}px;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.text};
`;

export const TooltipText = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.background};
  text-align: center;
`;
