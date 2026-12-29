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
    type ExerciseGroup,
} from '../../../../utils/exerciseGroups';
import { buildExerciseNoteItems } from '../../../../utils/exerciseNote';
import ExerciseSetRow from '../ExerciseSetRow';
import ExerciseTimerBadge from '../ExerciseTimerBadge';
import ExerciseNoteBlock from '../ExerciseNoteBlock';
import {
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
    /** Rest after a set of this group, in seconds (0 = none). */
    restForSet: (setIndex: number) => number;
    timer: ExerciseTimer | null;
    recordedSeconds: number | null;
    onToggleExpanded: () => void;
    onPlay: () => void;
    onToggleSet: (setIndex: number) => void;
    onOpenWeight: () => void;
}

const ExerciseAccordionItem: React.FC<ExerciseAccordionItemProps> = ({
    group,
    isExpanded,
    playState,
    completedSets,
    exerciseWeights,
    restForSet,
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
                    {/* Single lines keep every card the same height. */}
                    <ExerciseName $done={done} numberOfLines={1}>{groupName}</ExerciseName>
                    <ExerciseMetaRow>
                        <ExerciseMeta numberOfLines={1}>{buildGroupSchemeLabel(group)}</ExerciseMeta>
                        <ExerciseTimerBadge timer={timer} recordedSeconds={recordedSeconds} />
                    </ExerciseMetaRow>
                </ExerciseInfo>
                <ExerciseHeaderRight>
                    <WeightButton
                        onPress={onOpenWeight}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Editar carga e séries de ${groupName}`}
                    >
                        <WeightButtonLabel>Editar</WeightButtonLabel>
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
                    {setList.map(set => (
                        <ExerciseSetRow
                            key={set.index}
                            setIndex={set.index}
                            reps={set.reps}
                            checked={isGroupSetCompleted(group, completedSets, set.index)}
                            weightLabel={buildGroupWeightLabel(group, exerciseWeights, set.index)}
                            restSeconds={restForSet(set.index)}
                            onPress={() => onToggleSet(set.index)}
                        />
                    ))}
                    <ExerciseNoteBlock items={buildExerciseNoteItems(group.exercises, exerciseWeights)} />
                </ExerciseBody>
            )}
        </ExerciseAccordion>
    );
};

export default ExerciseAccordionItem;
