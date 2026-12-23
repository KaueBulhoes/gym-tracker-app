import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import {
  Container,
  DismissButton,
  FixButton,
  FixText,
  Message,
  TopRow,
} from './RestAlertNotice.styles';

interface RestAlertNoticeProps {
  message: string;
  onFix: () => void;
  onDismiss: () => void;
}

/** Short, non-blocking hint shown in the rest modal (B2). */
const RestAlertNotice: React.FC<RestAlertNoticeProps> = ({ message, onFix, onDismiss }) => {
  const { colors } = useTheme();
  return (
    <Container accessibilityLiveRegion="polite">
      <TopRow>
        <MaterialCommunityIcons name="bell-alert-outline" size={16} color={colors.warning} />
        <Message>{message}</Message>
        <DismissButton onPress={onDismiss} hitSlop={8} accessibilityLabel="Dispensar aviso neste treino">
          <MaterialCommunityIcons name="close" size={16} color={colors.neutral400} />
        </DismissButton>
      </TopRow>
      <FixButton onPress={onFix} accessibilityLabel="Ajustar configurações do aviso de descanso">
        <FixText>Ajustar</FixText>
      </FixButton>
    </Container>
  );
};

export default RestAlertNotice;
