import React from 'react';
import type { LayoutChangeEvent } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import RestHeaderBadge from '../RestHeaderBadge';
import {
    BackButton,
    ClockRow,
    Header,
    HeaderCenter,
    HeaderLeft,
    HeaderRight,
    HeaderRow,
    RestBadgeGhost,
    RestBadgeSlot,
    TimerText,
    WorkoutDescription,
    WorkoutTitle,
} from './ActiveWorkoutHeader.styles';

interface ActiveWorkoutHeaderProps {
    topInset: number;
    /** Workout day name. */
    title: string;
    /** Workout day description ('' = hidden). */
    description: string;
    /** Formatted workout clock (hh:mm:ss). */
    elapsedLabel: string;
    /** Shows the minimized rest box next to the clock. */
    showRestBadge: boolean;
    restSeconds: number;
    onExpandRest: () => void;
    onBack: () => void;
    /** Layout of the clock, used to place the rest modal animation target. */
    onClockLayout: (event: LayoutChangeEvent) => void;
}

const ActiveWorkoutHeader: React.FC<ActiveWorkoutHeaderProps> = ({
    topInset,
    title,
    description,
    elapsedLabel,
    showRestBadge,
    restSeconds,
    onExpandRest,
    onBack,
    onClockLayout,
}) => {
    const { colors } = useTheme();

    return (
        <Header $topInset={topInset}>
            <HeaderRow>
                <HeaderLeft>
                    <BackButton onPress={onBack} accessibilityLabel="Voltar">
                        <MaterialCommunityIcons name="arrow-left" size={22} color={colors.onSecondary} />
                    </BackButton>
                </HeaderLeft>

                <HeaderCenter>
                    <WorkoutTitle numberOfLines={1} accessibilityRole="header">{title}</WorkoutTitle>
                    {description ? (
                        <WorkoutDescription numberOfLines={2}>{description}</WorkoutDescription>
                    ) : null}

                    <ClockRow>
                        {showRestBadge && (
                            // Invisible twin of the rest box: keeps the workout
                            // clock centered while the box sits on its right.
                            <RestBadgeGhost pointerEvents="none" importantForAccessibility="no-hide-descendants">
                                <RestHeaderBadge remainingSeconds={restSeconds} onPress={onExpandRest} />
                            </RestBadgeGhost>
                        )}
                        <TimerText
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.6}
                            onLayout={onClockLayout}
                            accessibilityLabel={`Tempo de treino ${elapsedLabel}`}
                        >
                            {elapsedLabel}
                        </TimerText>
                        {showRestBadge && (
                            <RestBadgeSlot>
                                <RestHeaderBadge remainingSeconds={restSeconds} onPress={onExpandRest} />
                            </RestBadgeSlot>
                        )}
                    </ClockRow>
                </HeaderCenter>

                <HeaderRight />
            </HeaderRow>
        </Header>
    );
};

export default ActiveWorkoutHeader;
