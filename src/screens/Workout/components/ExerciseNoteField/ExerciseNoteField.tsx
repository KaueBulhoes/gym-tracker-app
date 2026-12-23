import React from 'react';
import { useTheme } from 'styled-components/native';
import { MAX_EXERCISE_NOTE_LENGTH } from '../../../../utils/exerciseNote';
import { CharCount, NoteInput, Section, SectionTitle } from './ExerciseNoteField.styles';

interface ExerciseNoteFieldProps {
    /** Note of the exercise selected in the modal ('' = no note). */
    value: string;
    onChange: (text: string) => void;
}

/** Optional free-text note of one exercise, edited inside the weight modal. */
const ExerciseNoteField: React.FC<ExerciseNoteFieldProps> = ({ value, onChange }) => {
    const { colors } = useTheme();

    return (
        <Section>
            <SectionTitle>Observação</SectionTitle>
            <NoteInput
                placeholder="Opcional. Ex.: próximo treino aumentar pra 25kg"
                placeholderTextColor={colors.neutral400}
                value={value}
                onChangeText={onChange}
                maxLength={MAX_EXERCISE_NOTE_LENGTH}
                accessibilityLabel="Observação do exercício"
            />
            <CharCount>{`${value.length}/${MAX_EXERCISE_NOTE_LENGTH}`}</CharCount>
        </Section>
    );
};

export default ExerciseNoteField;
