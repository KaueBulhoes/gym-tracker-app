import styled, { css } from 'styled-components/native';
import { spacing, typography } from '../../../../constants';
import { GRID } from '../SetGridRow/SetGridRow.styles';

/**
 * Card of the weight modal. It shrinks to the space left above the keyboard
 * (KeyboardAwareModal) and its content scrolls inside CardScroll, so long
 * content (one row per set, the note) never ends up behind the keyboard.
 */
export const ModalCard = styled.View`
  width: 100%;
  max-width: 340px;
  max-height: 100%;
  flex-shrink: 1;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutral600};
  overflow: hidden;
`;

export const CardScroll = styled.ScrollView.attrs({
  contentContainerStyle: {
    padding: spacing.base,
    gap: spacing.sm,
  },
  keyboardShouldPersistTaps: 'handled' as const,
  showsVerticalScrollIndicator: false,
})`
  flex-grow: 0;
  flex-shrink: 1;
`;

export const Title = styled.Text`
  padding-right: ${spacing.xl}px;
  margin-bottom: ${spacing.xs}px;
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const CloseButton = styled.Pressable`
  position: absolute;
  top: ${spacing.xs}px;
  right: ${spacing.xs}px;
  z-index: 1;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
`;

export const ToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const ToggleTexts = styled.View`
  flex: 1;
  gap: ${spacing.xxs}px;
`;

export const ToggleLabel = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ToggleHint = styled.Text`
  font-size: ${typography.small.fontSize}px;
  font-weight: ${typography.small.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ExerciseTabsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.xs}px;
`;

export const ExerciseTabButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  padding-vertical: ${spacing.sm}px;
  padding-horizontal: ${spacing.sm}px;
  border-radius: ${spacing.buttonRadius}px;
  border-width: 1px;
  border-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.neutral600};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : 'transparent'};
  align-items: center;
  justify-content: center;
`;

export const ExerciseTabText = styled.Text<{ $active: boolean }>`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.textInverse : theme.colors.textSecondary};
`;

/** Column titles, laid out with the same widths as SetGridRow. */
export const GridHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${GRID.gap}px;
  margin-top: ${spacing.xs}px;
`;

const headerText = css`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;

export const GridHeaderSet = styled.Text`
  ${headerText};
  width: ${GRID.setWidth}px;
`;

export const GridHeaderCell = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  gap: ${spacing.xs}px;
`;

export const GridHeaderText = styled.Text`
  ${headerText};
  flex: 1;
`;

/** Keeps the title centered over the box, not over box + unit. */
export const GridHeaderUnit = styled.View`
  width: ${GRID.unitWidth}px;
`;

export const GridHeaderAction = styled.View`
  width: ${GRID.actionWidth}px;
`;

export const GridRows = styled.View`
  gap: ${spacing.sm}px;
`;

export const AddSetButton = styled.Pressable`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: ${spacing.xs}px;
  height: 40px;
  border-radius: ${spacing.buttonRadius}px;
  border-width: 1px;
  border-style: dashed;
  border-color: ${({ theme }) => theme.colors.primary};
`;

export const AddSetText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ActionsRow = styled.View`
  flex-direction: row;
  gap: ${spacing.sm}px;
  margin-top: ${spacing.xs}px;
`;

export const CancelButton = styled.Pressable`
  flex: 1;
  height: 36px;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
  align-items: center;
`;

export const CancelButtonText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.neutral300};
`;

export const SaveButton = styled.Pressable`
  flex: 1;
  height: 36px;
  justify-content: center;
  border-radius: ${spacing.buttonRadius}px;
  background-color: ${({ theme }) => theme.colors.primary};
  align-items: center;
`;

export const SaveButtonText = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.textInverse};
`;
