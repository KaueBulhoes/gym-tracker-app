import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import { spacing } from '../../../../constants';
import type { ExerciseTimer, ExerciseWeight } from '../../../../types/workout';
import type { PlayState } from '../../../../utils/activeExercise';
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
    ActiveLabel,
    DoneMark,
    ExerciseAccordion,
    ExerciseBody,
    ExerciseHeader,
    ExerciseHeaderRight,
    ExerciseInfo,
    ExerciseMeta,
    ExerciseMetaRow,
    ExerciseName,
    PlayButton,
    WeightButton,
    WeightButtonLabel,
} from './ExerciseAccordionItem.styles';

interface ExerciseAccordionItemProps {
    group: ExerciseGroup;
    isExpanded: boolean;
    /** idle = play button, active = in progress (F3), done = check mark. */
    playState: PlayState;
    completedSets: Record<string, number[]>;
    exerciseWeights: Record<string, ExerciseWeight>;
    /** Rest between sets of this group, in seconds (0 = none). */
    restSeconds: number;
    timer: ExerciseTimer | null;
    recordedSeconds: number | null;
    onToggleExpanded: () => void;
    onPlay: () => void;
    onToggleSet: (setIndex: number, totalSets: number) => void;
    onOpenWeight: () => void;
}

const ExerciseAccordionItem: React.FC<ExerciseAccordionItemProps> = ({
    group,
    isExpanded,
    playState,
    completedSets,
    exerciseWeights,
    restSeconds,
    timer,
    recordedSeconds,
    onToggleExpanded,
    onPlay,
    onToggleSet,
    onOpenWeight,
}) => {
    const { colors } = useTheme();
    const groupName = getGroupName(group);
    const setList = buildGroupSetList(group);
    const done = playState === 'done';
    const active = playState === 'active';

    return (
        <ExerciseAccordion
            $done={done}
            $active={active}
            onPress={onToggleExpanded}
            accessibilityLabel={groupName}
            accessibilityState={{ expanded: isExpanded }}
        >
            <ExerciseHeader>
                {done ? (
                    <DoneMark accessible accessibilityLabel={`${groupName} concluído`}>
                        <MaterialCommunityIcons name="check-circle" size={28} color={colors.success} />
                    </DoneMark>
                ) : (
                    <PlayButton
                        onPress={onPlay}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={active ? `${groupName} em andamento` : `Iniciar ${groupName}`}
                    >
                        <MaterialCommunityIcons
                            name={active ? 'play-circle' : 'play-circle-outline'}
                            size={28}
                            color={colors.primary}
                        />
                    </PlayButton>
                )}
                <ExerciseInfo>
                    <ExerciseName $done={done}>{groupName}</ExerciseName>
                    <ExerciseMetaRow>
                        {active && <ActiveLabel>Em andamento</ActiveLabel>}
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
