import React from 'react';
import { useElapsedSeconds } from '../../../../hooks/useElapsedSeconds';
import { useWorkoutStore } from '../../../../stores/workoutStore';
import { formatClock } from '../../../../utils/workoutTimer';
import { Badge, BadgeClock, BadgeText } from './RunningWorkoutBadge.styles';

/**
 * Tag of the workout day in progress on the Home ("Em execução" above the
 * workout clock, green). Its own component so only it re-renders every second.
 */
const RunningWorkoutBadge: React.FC = () => {
    const elapsedSeconds = useElapsedSeconds();
    const isPaused = useWorkoutStore(state => state.activeWorkout?.isPaused ?? false);
    const clock = formatClock(elapsedSeconds);
    const status = isPaused ? 'Pausado' : 'Em execução';

    return (
        <Badge accessible accessibilityLabel={`Treino ${status.toLowerCase()}, ${clock}`}>
            <BadgeText>{status}</BadgeText>
            <BadgeClock>{clock}</BadgeClock>
        </Badge>
    );
};

export default RunningWorkoutBadge;
