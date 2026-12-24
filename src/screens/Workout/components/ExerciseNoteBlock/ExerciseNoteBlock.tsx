import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import type { ExerciseNoteItem } from '../../../../utils/exerciseNote';
import { List, NoteItem, NoteLabel, NoteText } from './ExerciseNoteBlock.styles';

interface ExerciseNoteBlockProps {
    items: ExerciseNoteItem[];
}

/** Block at the end of the open accordion showing the exercise note(s). */
const ExerciseNoteBlock: React.FC<ExerciseNoteBlockProps> = ({ items }) => {
    const { colors } = useTheme();

    if (items.length === 0) {
        return null;
    }

    return (
        <List>
            {items.map(item => {
                const label = item.exerciseName ? `${item.exerciseName}: ` : '';
                return (
                    <NoteItem
                        key={item.key}
                        accessible
                        accessibilityLabel={`Observação. ${label}${item.text}`}
                    >
                        <MaterialCommunityIcons
                            name="information-outline"
                            size={14}
                            color={colors.primary}
                        />
                        <NoteText>
                            {label ? <NoteLabel>{label}</NoteLabel> : null}
                            {item.text}
                        </NoteText>
                    </NoteItem>
                );
            })}
        </List>
    );
};

export default ExerciseNoteBlock;
