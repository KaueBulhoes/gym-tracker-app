import styled from 'styled-components/native';
import { spacing } from '../../../../constants';

export const Row = styled.View`
  flex-direction: row;
  align-items: stretch;
`;

/** Dashed link between the two cards, at mid height. */
export const Connector = styled.View`
  width: ${spacing.base}px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

/**
 * One dash of the link. Separate views instead of a one-side dashed
 * border, which Android does not draw reliably.
 */
export const Dash = styled.View`
  width: 4px;
  height: 2px;
  border-radius: 1px;
  background-color: ${({ theme }) => theme.colors.secondary};
`;
