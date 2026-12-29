import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/** Column widths shared by the header and every row of the weight modal grid. */
export const GRID = {
  setWidth: 36,
  unitWidth: 18,
  actionWidth: 32,
  gap: spacing.sm,
} as const;

export const Row = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${GRID.gap}px;
`;

export const SetNumber = styled.Text`
  width: ${GRID.setWidth}px;
  text-align: center;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

/** Value + unit of one editable column (Carga or Descanso). */
export const Cell = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xs}px;
`;

/**
 * Editable box: darker than the card so it reads as an input
 * (`background` sits below `backgroundElevated` in both themes).
 */
export const CellInput = styled.TextInput<{ $locked: boolean }>`
  flex: 1;
  min-width: 0;
  height: 40px;
  padding-horizontal: ${spacing.xs}px;
  border-radius: ${spacing.inputRadius}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  text-align: center;
  opacity: ${({ $locked }) => ($locked ? 0.45 : 1)};
`;

export const Unit = styled.Text`
  width: ${GRID.unitWidth}px;
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral400};
`;

export const DeleteButton = styled.Pressable<{ $disabled: boolean }>`
  width: ${GRID.actionWidth}px;
  height: 40px;
  align-items: center;
  justify-content: center;
  opacity: ${({ $disabled }) => ($disabled ? 0.3 : 1)};
`;
