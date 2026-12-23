import React from 'react';
import type { BottomAction, BottomButtonLabel } from '../../../../utils/bottomActions';
import {
    BottomControlButton,
    BottomControlSubtitle,
    BottomControlText,
    BottomControlsRow,
} from './WorkoutBottomControls.styles';

interface WorkoutBottomControlsProps {
    bottomInset: number;
    isPaused: boolean;
    /** Labels of Finalizar/Zerar: they act on the active exercise or on the day (F4). */
    labels: Record<BottomAction, BottomButtonLabel>;
    onPauseResume: () => void;
    onFinish: () => void;
    onReset: () => void;
}

const WorkoutBottomControls: React.FC<WorkoutBottomControlsProps> = ({
    bottomInset,
    isPaused,
    labels,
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
            <BottomControlSubtitle>tudo</BottomControlSubtitle>
        </BottomControlButton>

        <BottomControlButton
            onPress={onFinish}
            $variant="primary"
            accessibilityLabel={labels.finish.accessibilityLabel}
        >
            <BottomControlText $variant="primary">{labels.finish.title}</BottomControlText>
            <BottomControlSubtitle $variant="primary">{labels.finish.subtitle}</BottomControlSubtitle>
        </BottomControlButton>

        <BottomControlButton
            onPress={onReset}
            $variant="danger"
            accessibilityLabel={labels.reset.accessibilityLabel}
        >
            <BottomControlText $variant="danger">{labels.reset.title}</BottomControlText>
            <BottomControlSubtitle $variant="danger">{labels.reset.subtitle}</BottomControlSubtitle>
        </BottomControlButton>
    </BottomControlsRow>
);

export default WorkoutBottomControls;
