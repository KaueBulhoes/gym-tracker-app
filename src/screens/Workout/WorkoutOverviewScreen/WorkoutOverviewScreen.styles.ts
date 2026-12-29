import styled from 'styled-components/native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

export const Scroll = styled.ScrollView.attrs({
  contentContainerStyle: {
    padding: spacing.screenHorizontal,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
  },
})`
  flex: 1;
`;

const card = `
  border-radius: ${spacing.cardRadius}px;
  border-width: 1px;
`;

export const SummaryCard = styled.View`
  ${card};
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-color: ${({ theme }) => theme.colors.neutral600};
  padding: ${spacing.lg}px;
  gap: ${spacing.xs}px;
`;

export const DayTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  line-height: ${typography.h3.lineHeight}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const DayDescription = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  line-height: ${typography.caption.lineHeight}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const DayCount = styled.Text`
  font-size: ${typography.small.fontSize}px;
  color: ${({ theme }) => theme.colors.neutral400};
  margin-top: ${spacing.xxs}px;
`;

export const SectionTitle = styled.Text`
  font-size: ${typography.h3.fontSize}px;
  font-weight: ${typography.h3.fontWeight};
  color: ${({ theme }) => theme.colors.text};
  margin-top: ${spacing.sm}px;
`;

export const ExercisesCard = styled.View`
  ${card};
  background-color: ${({ theme }) => theme.colors.backgroundElevated};
  border-color: ${({ theme }) => theme.colors.neutral600};
  padding-horizontal: ${spacing.base}px;
`;

export const ExerciseRow = styled.View<{ $divider: boolean }>`
  flex-direction: row;
  align-items: center;
  gap: ${spacing.md}px;
  padding-vertical: ${spacing.md}px;
  border-top-width: ${({ $divider }) => ($divider ? 1 : 0)}px;
  border-top-color: ${({ theme }) => theme.colors.neutral600};
`;

export const ExerciseIcon = styled.View`
  width: 36px;
  height: 36px;
  border-radius: 18px;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.backgroundHighlight};
`;

export const ExerciseTexts = styled.View`
  flex: 1;
  gap: ${spacing.xxs}px;
`;

export const ExerciseName = styled.Text`
  font-size: ${typography.bodyBold.fontSize}px;
  font-weight: ${typography.bodyBold.fontWeight};
  color: ${({ theme }) => theme.colors.text};
`;

export const ExerciseScheme = styled.Text`
  font-size: ${typography.caption.fontSize}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const EmptyText = styled.Text`
  font-size: ${typography.body.fontSize}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  margin-top: ${spacing.xl}px;
`;
