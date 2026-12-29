import styled from 'styled-components/native';

export {
  Content,
  ErrorText,
  Footer,
  Row,
  RowItem,
  Section,
  SectionLabel,
  SuccessText,
  TabContent,
} from '../../settingsTabStyles';

/** Profile fields; locked (dimmed, no touches) while "Editar informações" is off. */
export const Fields = styled.View<{ $locked: boolean }>`
  opacity: ${({ $locked }) => ($locked ? 0.55 : 1)};
`;
