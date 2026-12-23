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

export const NoteInput = styled.TextInput.attrs({
  multiline: true,
  textAlignVertical: 'top' as const,
})`
  min-height: 72px;
  max-height: 140px;
  background-color: ${({ theme }) => theme.colors.backgroundInput};
  border-radius: ${spacing.buttonRadius}px;
  padding-horizontal: ${spacing.md}px;
  padding-vertical: ${spacing.sm}px;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${typography.caption.fontSize}px;
`;

export const CharCount = styled.Text`
  align-self: flex-end;
  font-size: ${typography.caption.fontSize}px;
  color: ${({ theme }) => theme.colors.neutral400};
`;
