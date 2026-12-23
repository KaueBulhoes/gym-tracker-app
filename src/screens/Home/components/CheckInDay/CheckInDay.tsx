import React from 'react';
import { formatDayA11y, formatWorkoutNames } from '../../../../utils/checkInCalendar';
import {
    Cell,
    DayButton,
    DayText,
    TooltipBubble,
    TooltipText,
    TooltipWrapper,
    type TooltipAlign,
} from './CheckInDay.styles';

interface CheckInDayProps {
    /** Day of the month; null renders an empty cell (outside the month). */
    day: number | null;
    month: number;
    /** Workout names finished on this day (empty = no workout). */
    names: string[];
    isToday: boolean;
    isFuture: boolean;
    /** Column in the week (0 = Sunday), keeps the tooltip inside the card. */
    column: number;
    showTooltip: boolean;
    /** Tap: shows the names for a moment. */
    onTap: (day: number) => void;
    /** Long press: shows the names while the finger is down. */
    onHold: (day: number) => void;
    onRelease: () => void;
}

const alignFor = (column: number): TooltipAlign => {
    if (column === 0) {
        return 'start';
    }
    return column === 6 ? 'end' : 'center';
};

/** One day of the check-in calendar, with the workout-name tooltip. */
const CheckInDay: React.FC<CheckInDayProps> = ({
    day,
    month,
    names,
    isToday,
    isFuture,
    column,
    showTooltip,
    onTap,
    onHold,
    onRelease,
}) => {
    if (day === null) {
        return <Cell $raised={false} importantForAccessibility="no" />;
    }

    const trained = names.length > 0;
    const tooltipVisible = showTooltip && trained;

    return (
        <Cell $raised={tooltipVisible}>
            {tooltipVisible && (
                <TooltipWrapper $align={alignFor(column)} pointerEvents="none">
                    <TooltipBubble>
                        <TooltipText>{formatWorkoutNames(names)}</TooltipText>
                    </TooltipBubble>
                </TooltipWrapper>
            )}
            <DayButton
                $trained={trained}
                $today={isToday}
                $future={isFuture}
                onPress={trained ? () => onTap(day) : undefined}
                onLongPress={trained ? () => onHold(day) : undefined}
                onPressOut={trained ? onRelease : undefined}
                accessibilityRole={trained ? 'button' : 'text'}
                accessibilityLabel={`${formatDayA11y(day, month, names)}${isToday ? ', hoje' : ''}`}
            >
                <DayText $trained={trained}>{day}</DayText>
            </DayButton>
        </Cell>
    );
};

export default CheckInDay;
