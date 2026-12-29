import React from 'react';
import { Connector, Dash, Row } from './ConjugatedPair.styles';

interface ConjugatedPairProps {
    children: [React.ReactNode, React.ReactNode];
}

/**
 * Conjugated pair (bi-set) side by side, linked in the middle
 * (2026-12-29, replaces the dashed rail on the left of the list).
 */
const ConjugatedPair: React.FC<ConjugatedPairProps> = ({ children }) => (
    <Row>
        {children[0]}
        <Connector importantForAccessibility="no-hide-descendants">
            <Dash />
            <Dash />
            <Dash />
        </Connector>
        {children[1]}
    </Row>
);

export default ConjugatedPair;
