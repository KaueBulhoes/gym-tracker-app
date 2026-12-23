import { KeyboardAvoidingView } from 'react-native';
import styled from 'styled-components/native';
import { spacing } from '../../constants';

/** Dims the whole window (also behind the keyboard) and shrinks above it. */
export const Avoider = styled(KeyboardAvoidingView).attrs({ behavior: 'padding' as const })`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const Overlay = styled.Pressable<{ $topInset: number; $bottomInset: number }>`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-horizontal: ${spacing.xl}px;
  padding-top: ${({ $topInset }) => $topInset + spacing.md}px;
  padding-bottom: ${({ $bottomInset }) => $bottomInset + spacing.md}px;
`;
