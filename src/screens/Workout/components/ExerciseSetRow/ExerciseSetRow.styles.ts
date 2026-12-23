import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const SetRow = styled.Pressable`
  flex-direction: row;
  align-items: center;
  padding-vertical: ${spacing.xs}px;
`;

export const SetCheckbox = styled.View<{ $checked: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border-width: 2px;
  border-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : theme.colors.neutral500};
  background-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.success : 'transparent'};
  align-items: center;
  justify-content: center;
  margin-right: ${spacing.md}px;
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
