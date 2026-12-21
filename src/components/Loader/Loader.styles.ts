import styled from 'styled-components/native';
import { spacing, typography } from '../../constants';

export const Container = styled.View<{ $fill: boolean }>`
  ${({ $fill }) => ($fill ? 'flex: 1;' : '')}
  align-items: center;
  justify-content: center;
  padding-vertical: ${spacing.xl}px;
  gap: ${spacing.sm}px;
`;

export const LoaderText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;
