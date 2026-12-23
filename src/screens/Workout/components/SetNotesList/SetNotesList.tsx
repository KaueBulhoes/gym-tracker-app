import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import type { SetNoteItem } from '../../../../utils/setNotes';
import { List, NoteItem, NoteLabel, NoteText } from './SetNotesList.styles';

interface SetNotesListProps {
    items: SetNoteItem[];
}

const buildLabel = (item: SetNoteItem): string =>
    item.exerciseName
        ? `${item.exerciseName} · Série ${item.setIndex + 1}: `
        : `Série ${item.setIndex + 1}: `;

/** Block at the end of the open accordion listing the per-set notes. */
const SetNotesList: React.FC<SetNotesListProps> = ({ items }) => {
    const { colors } = useTheme();

    if (items.length === 0) {
        return null;
    }

    return (
        <List>
            {items.map(item => (
                <NoteItem
                    key={item.key}
                    accessible
                    accessibilityLabel={`Observação. ${buildLabel(item)}${item.text}`}
                >
                    <MaterialCommunityIcons
                        name="information-outline"
                        size={14}
                        color={colors.primary}
                    />
                    <NoteText>
                        <NoteLabel>{buildLabel(item)}</NoteLabel>
                        {item.text}
                    </NoteText>
                </NoteItem>
            ))}
        </List>
    );
};

export default SetNotesList;
