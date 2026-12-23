import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { spacing } from '../../../../constants';
import type { WorkoutSession } from '../../../../types/workout';
import {
    WEEKDAY_INITIALS,
    buildMonthGrid,
    compareMonths,
    formatMonthTitle,
    getCurrentMonth,
    groupSessionsByDay,
    shiftMonth,
    type CalendarMonth,
} from '../../../../utils/checkInCalendar';
import CheckInDay from '../CheckInDay';
import {
    ArrowButton,
    Container,
    HeaderRow,
    MonthTitle,
    Summary,
    WeekRow,
    WeekdayText,
} from './CheckInCalendar.styles';

interface CheckInCalendarProps {
    sessions: WorkoutSession[];
}

/** How long a tapped day keeps its workout names on screen. */
const TOOLTIP_MS = 2000;

/** Monthly check-in calendar: days with a finished workout are marked. */
const CheckInCalendar: React.FC<CheckInCalendarProps> = ({ sessions }) => {
    const { colors } = useTheme();
    const now = new Date();
    const current = getCurrentMonth(now);
    const [viewed, setViewed] = useState<CalendarMonth>(current);
    const [tooltip, setTooltip] = useState<{ day: number; held: boolean } | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimer = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);
    useEffect(() => clearTimer, [clearTimer]);

    const grid = useMemo(() => buildMonthGrid(viewed.year, viewed.month), [viewed]);
    const byDay = useMemo(
        () => groupSessionsByDay(sessions, viewed.year, viewed.month),
        [sessions, viewed],
    );
    const trainedDays = Object.keys(byDay).length;
    const viewedVsCurrent = compareMonths(viewed, current);
    const canGoNext = viewedVsCurrent < 0;

    const changeMonth = (delta: number) => {
        clearTimer();
        setTooltip(null);
        setViewed(prev => shiftMonth(prev, delta));
    };

    const handleTap = (day: number) => {
        clearTimer();
        setTooltip({ day, held: false });
        timerRef.current = setTimeout(() => setTooltip(null), TOOLTIP_MS);
    };

    const handleHold = (day: number) => {
        clearTimer();
        setTooltip({ day, held: true });
    };

    // A tap fires pressOut before press, so only a long press is hidden here.
    const handleRelease = () => {
        setTooltip(prev => (prev?.held ? null : prev));
    };

    const isToday = (day: number) => viewedVsCurrent === 0 && day === now.getDate();
    const isFuture = (day: number) =>
        viewedVsCurrent > 0 || (viewedVsCurrent === 0 && day > now.getDate());

    return (
        <Container>
            <HeaderRow>
                <ArrowButton
                    $disabled={false}
                    onPress={() => changeMonth(-1)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Mês anterior"
                >
                    <MaterialCommunityIcons name="chevron-left" size={spacing.iconSize.md} color={colors.text} />
                </ArrowButton>
                <MonthTitle accessibilityRole="header">{formatMonthTitle(viewed)}</MonthTitle>
                <ArrowButton
                    $disabled={!canGoNext}
                    disabled={!canGoNext}
                    onPress={() => changeMonth(1)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Próximo mês"
                    accessibilityState={{ disabled: !canGoNext }}
                >
                    <MaterialCommunityIcons name="chevron-right" size={spacing.iconSize.md} color={colors.text} />
                </ArrowButton>
            </HeaderRow>

            <WeekRow importantForAccessibility="no-hide-descendants">
                {WEEKDAY_INITIALS.map((initial, i) => (
                    <WeekdayText key={i}>{initial}</WeekdayText>
                ))}
            </WeekRow>

            {grid.map((week, w) => (
                <WeekRow key={w}>
                    {week.map((day, column) => (
                        <CheckInDay
                            key={column}
                            day={day}
                            month={viewed.month}
                            names={day !== null ? byDay[day] ?? [] : []}
                            isToday={day !== null && isToday(day)}
                            isFuture={day !== null && isFuture(day)}
                            column={column}
                            showTooltip={day !== null && tooltip?.day === day}
                            onTap={handleTap}
                            onHold={handleHold}
                            onRelease={handleRelease}
                        />
                    ))}
                </WeekRow>
            ))}

            <Summary>
                {trainedDays === 1 ? '1 dia treinado' : `${trainedDays} dias treinados`}
            </Summary>
        </Container>
    );
};

export default CheckInCalendar;
