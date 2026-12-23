import React from 'react';
import {
    BottomControlButton,
    BottomControlText,
    BottomControlsRow,
} from './WorkoutBottomControls.styles';

interface WorkoutBottomControlsProps {
    bottomInset: number;
    isPaused: boolean;
    onPauseResume: () => void;
    onFinish: () => void;
    onReset: () => void;
}

const WorkoutBottomControls: React.FC<WorkoutBottomControlsProps> = ({
    bottomInset,
    isPaused,
    onPauseResume,
    onFinish,
    onReset,
}) => (
    <BottomControlsRow $bottomInset={bottomInset}>
        <BottomControlButton
            onPress={onPauseResume}
            $variant="neutral"
            accessibilityLabel={isPaused ? 'Retomar treino' : 'Pausar treino'}
        >
            <BottomControlText>{isPaused ? 'Retomar' : 'Pause'}</BottomControlText>
        </BottomControlButton>

        <BottomControlButton onPress={onFinish} $variant="primary" accessibilityLabel="Finalizar treino">
            <BottomControlText $variant="primary">Finalizar</BottomControlText>
        </BottomControlButton>

        <BottomControlButton onPress={onReset} $variant="danger" accessibilityLabel="Zerar treino">
            <BottomControlText $variant="danger">Zerar</BottomControlText>
        </BottomControlButton>
    </BottomControlsRow>
);

export default WorkoutBottomControls;
