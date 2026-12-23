import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, useWindowDimensions } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { useRestAlertHealth } from '../../../../hooks/useRestAlertHealth';
import { useWorkoutStore } from '../../../../stores/workoutStore';
import {
  computeMinimizeOffset,
  formatRestClock,
  type Point,
} from '../../../../utils/restDisplay';
import {
  ActionButton,
  ActionText,
  Card,
  CardLayer,
  MinimizeButton,
  Overlay,
  Timer,
  Title,
} from './RestTimerModal.styles';
import RestAlertNotice from '../RestAlertNotice';

interface RestTimerModalProps {
  remainingSeconds: number;
  isMinimized: boolean;
  /** Center of the header box, in window coordinates. */
  minimizeTarget: Point | null;
  onSkip: () => void;
  onMinimize: () => void;
}

const ANIMATION_MS = 300;

const RestTimerModal: React.FC<RestTimerModalProps> = ({
  remainingSeconds,
  isMinimized,
  minimizeTarget,
  onSkip,
  onMinimize,
}) => {
  const { colors } = useTheme();
  const window = useWindowDimensions();
  const progress = useRef(new Animated.Value(isMinimized ? 1 : 0)).current;
  const wasMinimized = useRef(isMinimized);
  const [isCollapsing, setIsCollapsing] = useState(false);

  const isActive = remainingSeconds > 0;
  // B2: first rest of each workout warns if the alert can't vibrate when locked.
  const workoutKey = useWorkoutStore(state => state.activeWorkout?.startedAt ?? null);
  const alertHealth = useRestAlertHealth(isActive, workoutKey);

  useEffect(() => {
    if (wasMinimized.current && !isMinimized) {
      // Reopened from the header box: play the minimize animation backwards.
      progress.setValue(1);
      Animated.timing(progress, {
        toValue: 0,
        duration: ANIMATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (!isMinimized) {
      progress.setValue(0);
    }
    wasMinimized.current = isMinimized;
  }, [isMinimized, progress]);

  const handleMinimize = () => {
    if (isCollapsing) {
      return;
    }
    setIsCollapsing(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: ANIMATION_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onMinimize();
      setIsCollapsing(false);
    });
  };

  const offset = computeMinimizeOffset(minimizeTarget, window);

  return (
    <Modal
      visible={isActive && (!isMinimized || isCollapsing)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleMinimize}
    >
      <Overlay $progress={progress} />
      <CardLayer pointerEvents="box-none">
        <Card $progress={progress} $offset={offset}>
          <MinimizeButton
            onPress={handleMinimize}
            disabled={isCollapsing}
            hitSlop={8}
            accessibilityLabel="Minimizar descanso"
          >
            <MaterialCommunityIcons
              name="arrow-collapse"
              size={18}
              color={colors.neutral300}
            />
          </MinimizeButton>
          <Title>Descanso</Title>
          <Timer accessibilityLabel={`Descanso restante ${remainingSeconds} segundos`}>
            {formatRestClock(remainingSeconds)}
          </Timer>
          <ActionButton
            onPress={onSkip}
            disabled={isCollapsing}
            accessibilityLabel="Pular descanso"
          >
            <ActionText>Pular</ActionText>
          </ActionButton>
          {alertHealth.message ? (
            <RestAlertNotice
              message={alertHealth.message}
              onFix={alertHealth.fix}
              onDismiss={alertHealth.dismiss}
            />
          ) : null}
        </Card>
      </CardLayer>
    </Modal>
  );
};

export default RestTimerModal;
