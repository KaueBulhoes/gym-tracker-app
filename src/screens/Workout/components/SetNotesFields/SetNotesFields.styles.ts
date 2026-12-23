import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Section = styled.View`
  gap: ${spacing.xs}px;
  margin-top: ${spacing.xs}px;
`;

export const SectionTitle = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const NoteRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const NoteLabel = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  width: 55px;
`;

export const NoteInput = styled.TextInput`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.buttonRadius}px;
  padding-horizontal: ${spacing.md}px;
  padding-vertical: ${spacing.sm}px;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${typography.caption.fontSize}px;
`;
