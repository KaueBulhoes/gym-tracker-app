import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

export const Header = styled.View<{ $topInset: number }>`
  padding-horizontal: ${spacing.screenHorizontal}px;
  height: ${({ $topInset }) =>
    $topInset + spacing.headerTopGap + spacing.headerBodyHeight}px;
  padding-top: ${({ $topInset }) => $topInset + spacing.headerTopGap}px;
  padding-bottom: ${spacing.headerBottomPadding}px;
  justify-content: flex-end;
  background-color: ${({ theme }) => theme.colors.secondaryDark};
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.neutral600};
`;

export const HeaderRow = styled.View`
  width: 100%;
  flex-direction: row;
  align-items: center;
`;

// Both sides share the same width so the timer stays visually centered.
// Just enough for the back button: leaves room for clock + rest box in the middle.
const HEADER_SIDE_WIDTH = 44;

export const HeaderLeft = styled.View`
  width: ${HEADER_SIDE_WIDTH}px;
  flex-direction: row;
  align-items: center;
  gap: ${spacing.sm}px;
`;

export const HeaderCenter = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

/** Gap between the workout clock and the minimized rest box. */
export const REST_BADGE_GAP = spacing.sm;

export const RestBadgeSlot = styled.View`
  margin-left: ${REST_BADGE_GAP}px;
`;

export const RestBadgeGhost = styled.View`
  margin-right: ${REST_BADGE_GAP}px;
  opacity: 0;
`;

export const HeaderRight = styled.View`
  width: ${HEADER_SIDE_WIDTH}px;
  align-items: flex-end;
  justify-content: center;
`;

export const BackButton = styled.Pressable`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  background-color: rgba(255, 255, 255, 0.1);
`;

export const TimerText = styled.Text`
  font-size: 32px;
  font-weight: ${typography.number.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
  font-variant: tabular-nums;
  flex-shrink: 1;
`;
