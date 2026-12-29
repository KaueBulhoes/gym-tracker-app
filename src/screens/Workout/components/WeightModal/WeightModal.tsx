import React, { useState } from 'react';
import { Switch } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import KeyboardAwareModal from '../../../../components/KeyboardAwareModal';
import type { ExerciseWeight } from '../../../../types/workout';
import {
    addSetRow,
    buildWeightInputs,
    removeSetRow,
    setDifferentWeights,
    toExerciseWeights,
    toSetSources,
    updateExerciseNote,
    updateRowRest,
    updateRowWeight,
    type WeightInputsState,
    type WeightModalExercise,
} from '../../../../utils/weightInputs';
import ExerciseNoteField from '../ExerciseNoteField';
import SetGridRow from '../SetGridRow';
import {
    ActionsRow,
    AddSetButton,
    AddSetText,
    CancelButton,
    CancelButtonText,
    CardScroll,
    CloseButton,
    ExerciseTabButton,
    ExerciseTabText,
    ExerciseTabsRow,
    GridHeader,
    GridHeaderAction,
    GridHeaderCell,
    GridHeaderSet,
    GridHeaderText,
    GridHeaderUnit,
    GridRows,
    ModalCard,
    SaveButton,
    SaveButtonText,
    Title,
    ToggleHint,
    ToggleLabel,
    ToggleRow,
    ToggleTexts,
} from './WeightModal.styles';

interface WeightModalProps {
    /** Group being edited. null hides the modal. */
    groupKey: string | null;
    exercises: WeightModalExercise[];
    existingWeights: Record<string, ExerciseWeight>;
    /** `setSources[exerciseId][i]` = old index of set i (null = added). */
    onSave: (weights: ExerciseWeight[], setSources: Record<string, (number | null)[]>) => void;
    /** Closes without saving (X, Cancelar, overlay, Android back). */
    onClose: () => void;
}

const EMPTY_STATE: WeightInputsState = { rows: {}, different: {}, notes: {} };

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
    const rows = active ? state.rows[active.id] ?? [] : [];

    const handleSave = () => {
        onSave(toExerciseWeights(exercises, state), toSetSources(exercises, state));
    };

    return (
        <KeyboardAwareModal
            visible={groupKey !== null}
            onClose={onClose}
            overlayAccessibilityLabel="Fechar modal de edição"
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
                        <ToggleTexts>
                            <ToggleLabel>Séries diferentes</ToggleLabel>
                            <ToggleHint>
                                {isDifferent
                                    ? 'Carga e descanso editados em cada série.'
                                    : 'A série 1 vale para todas.'}
                            </ToggleHint>
                        </ToggleTexts>
                        <Switch
                            value={isDifferent}
                            onValueChange={value =>
                                active && setState(prev => setDifferentWeights(prev, active.id, value))
                            }
                            trackColor={{ false: colors.neutral500, true: colors.secondaryLight }}
                            thumbColor={isDifferent ? colors.secondary : colors.neutral300}
                            accessibilityLabel="Séries diferentes"
                        />
                    </ToggleRow>

                    <GridHeader>
                        <GridHeaderSet>Série</GridHeaderSet>
                        <GridHeaderCell>
                            <GridHeaderText>Carga</GridHeaderText>
                            <GridHeaderUnit />
                        </GridHeaderCell>
                        <GridHeaderCell>
                            <GridHeaderText>Descanso</GridHeaderText>
                            <GridHeaderUnit />
                        </GridHeaderCell>
                        <GridHeaderAction />
                    </GridHeader>

                    <GridRows>
                        {active && rows.map((row, index) => (
                            <SetGridRow
                                key={row.key}
                                index={index}
                                weight={row.weight}
                                rest={row.rest}
                                canDelete={rows.length > 1}
                                locked={!isDifferent && index > 0}
                                onChangeWeight={text =>
                                    setState(prev => updateRowWeight(prev, active.id, index, text))
                                }
                                onChangeRest={text => setState(prev => updateRowRest(prev, active.id, index, text))}
                                onDelete={() => setState(prev => removeSetRow(prev, active.id, index))}
                            />
                        ))}
                    </GridRows>

                    {active && (
                        <AddSetButton
                            onPress={() => setState(prev => addSetRow(prev, active))}
                            accessibilityRole="button"
                            accessibilityLabel={`Adicionar série em ${active.name}`}
                        >
                            <MaterialCommunityIcons name="plus" size={18} color={colors.primary} />
                            <AddSetText>Adicionar Série</AddSetText>
                        </AddSetButton>
                    )}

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
                        <SaveButton onPress={handleSave} accessibilityLabel="Salvar alterações">
                            <SaveButtonText>Salvar</SaveButtonText>
                        </SaveButton>
                    </ActionsRow>
                </CardScroll>
            </ModalCard>
        </KeyboardAwareModal>
    );
};

export default WeightModal;
