import React from 'react';
import { Bar, Item, Label, Value } from './WorkoutStatsBar.styles';

interface WorkoutStatsBarProps {
    items: { label: string; value: string }[];
    /** Less vertical padding (ActiveWorkout, above the exercise list). */
    compact?: boolean;
}

/** Card split into equal columns: value on top, label below (WorkoutOverview, ActiveWorkout). */
const WorkoutStatsBar: React.FC<WorkoutStatsBarProps> = ({ items, compact = false }) => (
    <Bar $compact={compact}>
        {items.map((item, index) => (
            <Item
                key={item.label}
                $divider={index > 0}
                accessible
                accessibilityLabel={`${item.label}: ${item.value}`}
            >
                <Value numberOfLines={1} adjustsFontSizeToFit>{item.value}</Value>
                <Label>{item.label}</Label>
            </Item>
        ))}
    </Bar>
);

export default WorkoutStatsBar;
