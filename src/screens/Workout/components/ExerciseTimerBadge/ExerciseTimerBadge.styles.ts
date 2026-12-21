import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Wrapper = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xxs}px;
  margin-top: ${spacing.xxs}px;
`;

export const TimeText = styled.Text<{ $frozen: boolean }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $frozen, theme }) =>
    $frozen ? theme.colors.success : theme.colors.primary};
  font-variant: tabular-nums;
`;
