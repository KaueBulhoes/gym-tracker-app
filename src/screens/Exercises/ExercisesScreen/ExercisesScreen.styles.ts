import { SafeAreaView } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { spacing, typography } from '../../../constants';

export const Container = styled(SafeAreaView).attrs({
  edges: ['bottom'] as const,
})`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const Header = styled.View<{ $topInset: number }>`
  flex-direction: row;
  align-items: flex-end;
  padding-horizontal: ${spacing.screenHorizontal}px;
  height: ${({ $topInset }) =>
    $topInset + spacing.headerTopGap + spacing.headerBodyHeight}px;
  padding-top: ${({ $topInset }) => $topInset + spacing.headerTopGap}px;
  padding-bottom: ${spacing.headerBottomPadding}px;
  background-color: ${({ theme }) => theme.colors.secondaryDark};
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.neutral600};
`;

export const BackButton = styled.Pressable`
  margin-right: ${spacing.md}px;
`;

export const HeaderTitle = styled.Text`
  font-size: ${typography.h2.fontSize}px;
  font-weight: ${typography.h2.fontWeight};
  color: ${({ theme }) => theme.colors.onSecondary};
`;

export const HeaderCount = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.onSecondary};
  opacity: 0.8;
  margin-left: ${spacing.sm}px;
  margin-bottom: 4px;
`;

export const FilterScroll = styled.ScrollView.attrs({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  contentContainerStyle: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingVertical: spacing.md,
  },
})`
  flex-grow: 0;
  flex-shrink: 0;
`;

export const SectionHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-horizontal: ${spacing.screenHorizontal}px;
  padding-top: ${spacing.base}px;
  padding-bottom: ${spacing.sm}px;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const SectionTitle = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const SectionCount = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const ExerciseRow = styled.Pressable`
  flex-direction: row;
  align-items: center;
  margin-horizontal: ${spacing.screenHorizontal}px;
  margin-bottom: ${spacing.sm}px;
  padding: ${spacing.md}px ${spacing.base}px;
  border-radius: ${spacing.cardRadius}px;
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
`;

export const ExerciseInfo = styled.View`
  flex: 1;
  margin-right: ${spacing.sm}px;
`;

export const ExerciseName = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ExerciseDetail = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  font-weight: ${typography.caption.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 2px;
`;

export const KindBadge = styled.View<{ $compound: boolean }>`
  padding-horizontal: ${spacing.sm}px;
  padding-vertical: 2px;
  border-radius: 4px;
  border-width: 1px;
  border-color: ${({ $compound, theme }) =>
    $compound ? theme.colors.primary : theme.colors.neutral500};
`;

export const KindBadgeText = styled.Text<{ $compound: boolean }>`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: ${({ $compound, theme }) =>
    $compound ? theme.colors.primary : theme.colors.textSecondary};
`;

export const StateContainer = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-horizontal: ${spacing.screenHorizontal}px;
`;

export const StateText = styled.Text`
  font-size: ${typography.body.fontSize}px;
  font-weight: ${typography.body.fontWeight};
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  margin-bottom: ${spacing.base}px;
`;

export const ListFooter = styled.View`
  height: ${spacing.xl}px;
`;
