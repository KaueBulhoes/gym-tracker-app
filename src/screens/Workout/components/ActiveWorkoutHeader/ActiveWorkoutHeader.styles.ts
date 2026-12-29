import styled from 'styled-components/native';
import { spacing, typography } from '../../../../constants';

/**
 * Taller than the other headers: holds the workout title, description and
 * clock, so its height follows the content.
 */
export const Header = styled.View<{ $topInset: number }>`
  padding-horizontal: ${spacing.screenHorizontal}px;
  padding-top: ${({ $topInset }) => $topInset + spacing.headerTopGap}px;
  padding-bottom: ${spacing.md}px;
  background-color: ${({ theme }) => theme.colors.secondaryDark};
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.neutral600};
`;

export const HeaderRow = styled.View`
  width: 100%;
  flex-direction: row;
  align-items: flex-start;
`;

// Both sides share the same width so the center column stays centered.
const HEADER_SIDE_WIDTH = 44;

export const HeaderLeft = styled.View`
  width: ${HEADER_SIDE_WIDTH}px;
  flex-direction: row;
  align-items: center;
`;

export const HeaderCenter = styled.View`
  flex: 1;
  align-items: center;
`;

export const HeaderRight = styled.View`
  width: ${HEADER_SIDE_WIDTH}px;
`;

export const BackButton = styled.Pressable`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  background-color: rgba(255, 255, 255, 0.1);
`;

export const WorkoutTitle = styled.Text`
  font-size: ${typography.h2.fontSize}px;
  line-height: 36px;
  font-weight: ${typography.h2.fontWeight};
  color: ${({ theme }) => theme.colors.onSecondary};
  text-align: center;
`;

export const WorkoutDescription = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  line-height: ${typography.caption.lineHeight}px;
  color: ${({ theme }) => theme.colors.onSecondaryMuted};
  text-align: center;
`;

export const ClockRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-top: ${spacing.xs}px;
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

export const TimerText = styled.Text`
  font-size: ${typography.numberSmall.fontSize}px;
  line-height: ${typography.numberSmall.lineHeight}px;
  font-weight: ${typography.number.fontWeight};
  color: ${({ theme }) => theme.colors.primary};
  font-variant: tabular-nums;
  flex-shrink: 1;
`;
