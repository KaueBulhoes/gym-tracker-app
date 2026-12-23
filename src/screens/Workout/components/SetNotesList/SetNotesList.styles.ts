import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const List = styled.View`
  gap: ${spacing.xs}px;
  margin-top: ${spacing.xs}px;
  padding-top: ${spacing.sm}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.neutral600};
`;

export const NoteItem = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: ${spacing.xs}px;
`;

export const NoteText = styled.Text`
  flex: 1;
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const NoteLabel = styled.Text`
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;
