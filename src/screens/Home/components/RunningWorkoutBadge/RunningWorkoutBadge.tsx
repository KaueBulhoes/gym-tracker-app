import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { useElapsedSeconds } from '../../../../hooks/useElapsedSeconds';
import { useWorkoutStore } from '../../../../stores/workoutStore';
import { formatClock } from '../../../../utils/workoutTimer';
import { Badge, BadgeClock, BadgeText, ClockRow } from './RunningWorkoutBadge.styles';

/**
 * Tag of the workout day in progress on the Home ("Em execução" + workout
 * clock). Its own component so only it re-renders every second.
 */
const RunningWorkoutBadge: React.FC = () => {
    const { colors } = useTheme();
    const elapsedSeconds = useElapsedSeconds();
    const isPaused = useWorkoutStore(state => state.activeWorkout?.isPaused ?? false);
    const clock = formatClock(elapsedSeconds);
    const status = isPaused ? 'Pausado' : 'Em execução';

    return (
        <Badge accessible accessibilityLabel={`Treino ${status.toLowerCase()}, ${clock}`}>
            <BadgeText>{status}</BadgeText>
            <ClockRow>
                <MaterialCommunityIcons name="timer-outline" size={12} color={colors.primary} />
                <BadgeClock>{clock}</BadgeClock>
            </ClockRow>
        </Badge>
    );
};

export default RunningWorkoutBadge;
