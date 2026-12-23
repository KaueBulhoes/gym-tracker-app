import React from 'react';
import { useTheme } from 'styled-components/native';
import { MAX_SET_NOTE_LENGTH } from '../../../../utils/weightInputs';
import {
    NoteInput,
    NoteLabel,
    NoteRow,
    Section,
    SectionTitle,
} from './SetNotesFields.styles';

interface SetNotesFieldsProps {
    /** One entry per set of the selected exercise ('' = no note). */
    notes: string[];
    onChange: (setIndex: number, text: string) => void;
}

/** Optional free-text note per set, edited inside the weight modal. */
const SetNotesFields: React.FC<SetNotesFieldsProps> = ({ notes, onChange }) => {
    const { colors } = useTheme();

    if (notes.length === 0) {
        return null;
    }

    return (
        <Section>
            <SectionTitle>Observações</SectionTitle>
            {notes.map((note, index) => (
                <NoteRow key={index}>
                    <NoteLabel>{`Série ${index + 1}`}</NoteLabel>
                    <NoteInput
                        placeholder="Opcional"
                        placeholderTextColor={colors.neutral400}
                        value={note}
                        onChangeText={text => onChange(index, text)}
                        maxLength={MAX_SET_NOTE_LENGTH}
                        returnKeyType="done"
                        accessibilityLabel={`Observação da série ${index + 1}`}
                    />
                </NoteRow>
            ))}
        </Section>
    );
};

export default SetNotesFields;
