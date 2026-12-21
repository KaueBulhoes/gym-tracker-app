import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useTheme } from 'styled-components/native';
import { Container, LoaderText } from './Loader.styles';

interface LoaderProps {
    /** Optional message under the spinner (PT-BR). */
    text?: string;
    /** Fills the available space (full-screen loaders). */
    fill?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ text, fill = false }) => {
    const { colors } = useTheme();
    return (
        <Container
            $fill={fill}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={text ?? 'Carregando'}
        >
            <ActivityIndicator size="large" color={colors.primary} />
            {text ? <LoaderText>{text}</LoaderText> : null}
        </Container>
    );
};

export default Loader;
