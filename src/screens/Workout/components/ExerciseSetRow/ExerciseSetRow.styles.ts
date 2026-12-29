import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

const PLAY_SLOT = 32;
const CHECKBOX_SIZE = 20;
const CHECKBOX_OFFSET = (PLAY_SLOT - CHECKBOX_SIZE) / 2;

export const SetRow = styled.Pressable`
  flex-direction: row;
  align-items: center;
  padding-vertical: ${spacing.xs}px;
`;

export const SetCheckbox = styled.View<{ $checked: boolean }>`
  width: ${CHECKBOX_SIZE}px;
  height: ${CHECKBOX_SIZE}px;
  border-radius: 4px;
  border-width: 2px;
  border-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : theme.colors.neutral500};
  background-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : 'transparent'};
  align-items: center;
  justify-content: center;
  /* Centered under the 32px play button; text starts under the exercise name. */
  margin-left: ${CHECKBOX_OFFSET}px;
  margin-right: ${CHECKBOX_OFFSET + spacing.sm}px;
`;

export const SetText = styled.Text<{ $checked: boolean }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ $checked, theme }) =>
    $checked ? theme.colors.neutral400 : theme.colors.text};
  flex: 1;
`;

export const SetWeight = styled.Text<{ $checked: boolean }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $checked, theme }) =>
    $checked ? theme.colors.neutral500 : theme.colors.primary};
`;
