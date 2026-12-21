import React from 'react';
import { Modal } from 'react-native';
import {
  Card,
  Overlay,
  SkipButton,
  SkipText,
  Timer,
  Title,
} from './RestTimerModal.styles';

interface RestTimerModalProps {
  remainingSeconds: number;
  onSkip: () => void;
}

const formatRest = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const RestTimerModal: React.FC<RestTimerModalProps> = ({
  remainingSeconds,
  onSkip,
}) => (
  <Modal
    visible={remainingSeconds > 0}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={onSkip}
  >
    <Overlay>
      <Card>
        <Title>Descanso</Title>
        <Timer accessibilityLabel={`Descanso restante ${remainingSeconds} segundos`}>
          {formatRest(remainingSeconds)}
        </Timer>
        <SkipButton onPress={onSkip} accessibilityLabel="Pular descanso">
          <SkipText>Pular</SkipText>
        </SkipButton>
      </Card>
    </Overlay>
  </Modal>
);

export default RestTimerModal;
