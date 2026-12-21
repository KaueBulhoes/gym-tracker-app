import React from 'react';
import { Modal } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import Button from '../../../../components/Button';
import {
  Card,
  CloseButton,
  DayName,
  HeaderRow,
  Message,
  Overlay,
} from './ActiveWorkoutConflictModal.styles';

interface ActiveWorkoutConflictModalProps {
  visible: boolean;
  activeDayName: string;
  onResume: () => void;
  onRestart: () => void;
  onClose: () => void;
}

const ActiveWorkoutConflictModal: React.FC<ActiveWorkoutConflictModalProps> = ({
  visible,
  activeDayName,
  onResume,
  onRestart,
  onClose,
}) => {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Overlay onPress={onClose} accessibilityLabel="Fechar aviso de treino em andamento">
        <Card onStartShouldSetResponder={() => true}>
          <HeaderRow>
            <Message>
              Você tem o treino <DayName>{activeDayName}</DayName> em andamento
            </Message>
            <CloseButton onPress={onClose} accessibilityLabel="Fechar">
              <MaterialCommunityIcons name="close" size={20} color={colors.neutral400} />
            </CloseButton>
          </HeaderRow>
          <Button title={`Retomar ${activeDayName}`} onPress={onResume} />
          <Button title="Zerar e começar este" onPress={onRestart} variant="outline" />
        </Card>
      </Overlay>
    </Modal>
  );
};

export default ActiveWorkoutConflictModal;
