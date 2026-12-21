import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import type { ExerciseTimer } from '../../../../types/workout';
import { computeExerciseSeconds, formatExerciseTime } from '../../../../utils/exerciseTimer';
import { TimeText, Wrapper } from './ExerciseTimerBadge.styles';

interface ExerciseTimerBadgeProps {
    /** Running (or paused) timer of this group, if any. */
    timer: ExerciseTimer | null;
    /** Recorded (frozen) time of this group, if any. Takes precedence. */
    recordedSeconds: number | null;
}

const ExerciseTimerBadge: React.FC<ExerciseTimerBadgeProps> = ({ timer, recordedSeconds }) => {
    const { colors } = useTheme();
    const [now, setNow] = useState(() => Date.now());
    const isRunning = recordedSeconds === null && timer?.resumedAt != null;

    useEffect(() => {
        setNow(Date.now());
        if (!isRunning) {
            return;
        }
        const interval = setInterval(() => setNow(Date.now()), 1000);
        const subscription = AppState.addEventListener('change', status => {
            if (status === 'active') {
                setNow(Date.now());
            }
        });
        return () => {
            clearInterval(interval);
            subscription.remove();
        };
    }, [isRunning, timer]);

    const frozen = recordedSeconds !== null;
    const seconds = frozen ? recordedSeconds : timer ? computeExerciseSeconds(timer, now) : null;
    if (seconds === null) {
        return null;
    }

    const label = formatExerciseTime(seconds);
    return (
        <Wrapper
            accessible
            accessibilityLabel={frozen ? `Tempo registrado do exercício: ${label}` : `Tempo do exercício: ${label}`}
        >
            <MaterialCommunityIcons
                name="timer-outline"
                size={14}
                color={frozen ? colors.success : colors.primary}
            />
            <TimeText $frozen={frozen}>{label}</TimeText>
        </Wrapper>
    );
};

export default ExerciseTimerBadge;
