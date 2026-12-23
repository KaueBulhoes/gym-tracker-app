import React, { useState } from 'react';
import { Switch } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import KeyboardAwareModal from '../../../../components/KeyboardAwareModal';
import type { ExerciseWeight } from '../../../../types/workout';
import {
    buildWeightInputs,
    numericOnly,
    toExerciseWeights,
    updateExerciseNote,
    type WeightInputsState,
    type WeightModalExercise,
} from '../../../../utils/weightInputs';
import {
    ActionsRow,
    CancelButton,
    CancelButtonText,
    CardScroll,
    CloseButton,
    ExerciseTabButton,
    ExerciseTabText,
    ExerciseTabsRow,
    ModalCard,
    SaveButton,
    SaveButtonText,
    Title,
    ToggleLabel,
    ToggleRow,
    WeightInput,
    WeightSetLabel,
    WeightSetRow,
    WeightUnit,
} from './WeightModal.styles';
import ExerciseNoteField from '../ExerciseNoteField';

interface WeightModalProps {
    /** Group being edited. null hides the modal. */
    groupKey: string | null;
    exercises: WeightModalExercise[];
    existingWeights: Record<string, ExerciseWeight>;
    onSave: (weights: ExerciseWeight[]) => void;
    /** Closes without saving (X, Cancelar, overlay, Android back). */
    onClose: () => void;
}

const EMPTY_STATE: WeightInputsState = { inputs: {}, different: {}, notes: {} };

const WeightModal: React.FC<WeightModalProps> = ({
    groupKey,
    exercises,
    existingWeights,
    onSave,
    onClose,
}) => {
    const { colors } = useTheme();
    const [initializedFor, setInitializedFor] = useState<string | null>(null);
    const [state, setState] = useState<WeightInputsState>(EMPTY_STATE);
    const [activeId, setActiveId] = useState<string | null>(null);

    // Inputs are a local copy taken every time the modal opens, so closing
    // without saving never touches the store.
    if (groupKey !== initializedFor) {
        setInitializedFor(groupKey);
        setState(groupKey ? buildWeightInputs(exercises, existingWeights) : EMPTY_STATE);
        setActiveId(groupKey ? exercises[0]?.id ?? null : null);
    }

    const active = exercises.find(ex => ex.id === activeId);
    const isDifferent = active ? state.different[active.id] ?? false : false;
    const activeInputs = active ? state.inputs[active.id] ?? [] : [];

    const setDifferent = (value: boolean) => {
        if (!active) { return; }
        setState(prev => {
            const current = prev.inputs[active.id] ?? [];
            return {
                ...prev,
                different: { ...prev.different, [active.id]: value },
                inputs: value
                    ? prev.inputs
                    : { ...prev.inputs, [active.id]: Array(current.length).fill(current[0] ?? '') },
            };
        });
    };

    const setInput = (index: number, text: string) => {
        if (!active) { return; }
        const cleaned = numericOnly(text);
        setState(prev => {
            const current = prev.inputs[active.id] ?? [];
            const next = (prev.different[active.id] ?? false)
                ? current.map((v, i) => (i === index ? cleaned : v))
                : Array(current.length).fill(cleaned);
            return { ...prev, inputs: { ...prev.inputs, [active.id]: next } };
        });
    };

    const handleSave = () => {
        onSave(toExerciseWeights(exercises, state));
    };

    const renderInput = (index: number, label: string, a11y: string) => (
        <WeightSetRow key={index}>
            <WeightSetLabel>{label}</WeightSetLabel>
            <WeightInput
                placeholder="0"
                placeholderTextColor={colors.neutral400}
                value={activeInputs[index] ?? ''}
                onChangeText={text => setInput(index, text)}
                keyboardType="decimal-pad"
                maxLength={6}
                accessibilityLabel={a11y}
            />
            <WeightUnit>kg</WeightUnit>
        </WeightSetRow>
    );

    return (
        <KeyboardAwareModal
            visible={groupKey !== null}
            onClose={onClose}
            overlayAccessibilityLabel="Fechar modal de carga"
        >
            <ModalCard onStartShouldSetResponder={() => true}>
                <CloseButton onPress={onClose} hitSlop={8} accessibilityLabel="Fechar sem salvar">
                    <MaterialCommunityIcons name="close" size={18} color={colors.neutral400} />
                </CloseButton>
                <CardScroll>
                    <Title>{exercises.map(e => e.name).join(' + ')}</Title>

                    {exercises.length > 1 && (
                        <ExerciseTabsRow>
                            {exercises.map(ex => {
                                const isActive = activeId === ex.id;
                                return (
                                    <ExerciseTabButton
                                        key={ex.id}
                                        $active={isActive}
                                        onPress={() => setActiveId(ex.id)}
                                        accessibilityLabel={`Selecionar ${ex.name}`}
                                    >
                                        <ExerciseTabText $active={isActive}>{ex.name}</ExerciseTabText>
                                    </ExerciseTabButton>
                                );
                            })}
                        </ExerciseTabsRow>
                    )}

                    <ToggleRow>
                        <ToggleLabel>Cargas diferentes por série</ToggleLabel>
                        <Switch
                            value={isDifferent}
                            onValueChange={setDifferent}
                            trackColor={{ false: colors.neutral500, true: colors.secondaryLight }}
                            thumbColor={isDifferent ? colors.secondary : colors.neutral300}
                            accessibilityLabel="Cargas diferentes por série"
                        />
                    </ToggleRow>

                    {isDifferent
                        ? Array.from({ length: active?.totalSets ?? 0 }).map((_, i) =>
                              renderInput(i, `Série ${i + 1}`, `Carga série ${i + 1}`),
                          )
                        : renderInput(0, 'Carga', 'Carga')}

                    {active && (
                        <ExerciseNoteField
                            value={state.notes[active.id] ?? ''}
                            onChange={text => setState(prev => updateExerciseNote(prev, active.id, text))}
                        />
                    )}

                    <ActionsRow>
                        <CancelButton onPress={onClose} accessibilityLabel="Cancelar sem salvar">
                            <CancelButtonText>Cancelar</CancelButtonText>
                        </CancelButton>
                        <SaveButton onPress={handleSave} accessibilityLabel="Salvar carga">
                            <SaveButtonText>Salvar</SaveButtonText>
                        </SaveButton>
                    </ActionsRow>
                </CardScroll>
            </ModalCard>
        </KeyboardAwareModal>
    );
};

export default WeightModal;
