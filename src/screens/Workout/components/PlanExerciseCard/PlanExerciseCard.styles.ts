import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/**
 * 'full' = one exercise per row; 'compact' = half of a conjugated pair
 * (square-ish, dashed border, content stacked to fit half the width).
 */
export type CardVariant = 'full' | 'compact';

export const Card = styled.View<{ $variant: CardVariant }>`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  padding: ${({ $variant }) => ($variant === 'compact' ? spacing.md : spacing.cardPadding)}px;
  border-width: ${({ $variant }) => ($variant === 'compact' ? 1.5 : 1)}px;
  border-style: ${({ $variant }) => ($variant === 'compact' ? 'dashed' : 'solid')};
  border-color: ${({ $variant, theme }) =>
    $variant === 'compact' ? theme.colors.secondary : theme.colors.neutral600};
  min-height: ${({ $variant }) => ($variant === 'compact' ? 140 : 0)}px;
  gap: ${spacing.xs}px;
`;

export const TopRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const Actions = styled.View`
  flex-direction: row;
  margin-left: auto;
`;

export const Name = styled.Text<{ $variant: CardVariant }>`
  flex: ${({ $variant }) => ($variant === 'full' ? 1 : 0)};
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const MetaRow = styled.View<{ $variant: CardVariant }>`
  flex-direction: ${({ $variant }) => ($variant === 'full' ? 'row' : 'column')};
  align-items: ${({ $variant }) => ($variant === 'full' ? 'center' : 'flex-start')};
  justify-content: space-between;
  gap: ${spacing.xs}px;
`;

export const Meta = styled.Text`
  flex-shrink: 1;
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const IconButton = styled.Pressable`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
`;

export const DropSetTag = styled.View`
  border-radius: 4px;
  padding-horizontal: ${spacing.xs}px;
  padding-vertical: ${spacing.xxs}px;
  background-color: rgba(245, 158, 11, 0.15);
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.warning};
`;

export const DropSetTagText = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.warning};
`;

export const Notes = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-style: italic;
`;
