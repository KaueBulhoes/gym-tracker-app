import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { spacing } from '../../../../constants';
import type { ExerciseTimer, ExerciseWeight } from '../../../../types/workout';
import {
    buildGroupSchemeLabel,
    buildGroupSetList,
    buildGroupWeightLabel,
    getGroupName,
    isGroupSetCompleted,
    toSetCountExercises,
    type ExerciseGroup,
} from '../../../../utils/exerciseGroups';
import { buildSetNoteItems, groupSetHasNote } from '../../../../utils/setNotes';
import ExerciseSetRow from '../ExerciseSetRow';
import ExerciseTimerBadge from '../ExerciseTimerBadge';
import SetNotesList from '../SetNotesList';
import {
    Checkbox,
    ExerciseAccordion,
    ExerciseBody,
    ExerciseHeader,
    ExerciseHeaderRight,
    ExerciseInfo,
    ExerciseMeta,
    ExerciseMetaRow,
    ExerciseName,
    WeightButton,
    WeightButtonLabel,
} from './ExerciseAccordionItem.styles';

interface ExerciseAccordionItemProps {
    group: ExerciseGroup;
    isExpanded: boolean;
    done: boolean;
    completedSets: Record<string, number[]>;
    exerciseWeights: Record<string, ExerciseWeight>;
    /** Rest between sets of this group, in seconds (0 = none). */
    restSeconds: number;
    timer: ExerciseTimer | null;
    recordedSeconds: number | null;
    onToggleExpanded: () => void;
    onToggleDone: () => void;
    onToggleSet: (setIndex: number, totalSets: number) => void;
    onOpenWeight: () => void;
}

const ExerciseAccordionItem: React.FC<ExerciseAccordionItemProps> = ({
    group,
    isExpanded,
    done,
    completedSets,
    exerciseWeights,
    restSeconds,
    timer,
    recordedSeconds,
    onToggleExpanded,
    onToggleDone,
    onToggleSet,
    onOpenWeight,
}) => {
    const { colors } = useTheme();
    const groupName = getGroupName(group);
    const setList = buildGroupSetList(group);

    return (
        <ExerciseAccordion
            $done={done}
            onPress={onToggleExpanded}
            accessibilityLabel={groupName}
        >
            <ExerciseHeader>
                <Checkbox
                    $checked={done}
                    onPress={onToggleDone}
                    accessibilityLabel={`Marcar ${groupName} como concluído`}
                >
                    {done && (
                        <MaterialCommunityIcons name="check" size={16} color={colors.textInverse} />
                    )}
                </Checkbox>
                <ExerciseInfo>
                    <ExerciseName $done={done}>{groupName}</ExerciseName>
                    <ExerciseMetaRow>
                        <ExerciseMeta>{buildGroupSchemeLabel(group)}</ExerciseMeta>
                        <ExerciseTimerBadge timer={timer} recordedSeconds={recordedSeconds} />
                    </ExerciseMetaRow>
                </ExerciseInfo>
                <ExerciseHeaderRight>
                    <WeightButton onPress={onOpenWeight} accessibilityLabel={`Carga de ${groupName}`}>
                        <MaterialCommunityIcons
                            name="weight-kilogram"
                            size={spacing.iconSize.md}
                            color={colors.primary}
                        />
                        <WeightButtonLabel>Carga</WeightButtonLabel>
                    </WeightButton>
                    <MaterialCommunityIcons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={spacing.iconSize.md}
                        color={colors.neutral400}
                    />
                </ExerciseHeaderRight>
            </ExerciseHeader>

            {isExpanded && (
                <ExerciseBody>
                    {setList.map((set, setIdx) => (
                        <ExerciseSetRow
                            key={set.index}
                            setIndex={set.index}
                            reps={set.reps}
                            checked={isGroupSetCompleted(group, completedSets, set.index)}
                            weightLabel={buildGroupWeightLabel(group, exerciseWeights, set.index)}
                            restSeconds={setIdx === setList.length - 1 ? 0 : restSeconds}
                            hasNote={groupSetHasNote(group.exercises, exerciseWeights, set.index)}
                            onPress={() => onToggleSet(set.index, setList.length)}
                        />
                    ))}
                    <SetNotesList items={buildSetNoteItems(toSetCountExercises(group), exerciseWeights)} />
                </ExerciseBody>
            )}
        </ExerciseAccordion>
    );
};

export default ExerciseAccordionItem;
