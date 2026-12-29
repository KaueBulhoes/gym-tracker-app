import styled from 'styled-components/native';
import { spacing } from '../../../constants';

export const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

/** Volume and set counters, fixed below the header. */
export const ProgressSection = styled.View`
  padding-top: ${spacing.md}px;
  padding-horizontal: ${spacing.screenHorizontal}px;
`;

export const ScrollContent = styled.ScrollView``;

export const Content = styled.View`
  padding-horizontal: ${spacing.screenHorizontal}px;
  padding-top: ${spacing.md}px;
  padding-bottom: ${spacing.xxxl}px;
  gap: ${spacing.sm}px;
`;
