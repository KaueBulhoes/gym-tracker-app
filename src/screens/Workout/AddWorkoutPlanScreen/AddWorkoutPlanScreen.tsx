import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { spacing } from '../../../constants';
import {
    BackButton,
    Container,
    Content,
    Header,
    HeaderTitle,
    Panel,
    PanelLabel,
    RadioCircle,
    RadioDescription,
    RadioDot,
    RadioGroup,
    RadioLabel,
    RadioLeft,
    RadioOption,
    RadioTextGroup,
    ScrollContent,
    SectionLabel,
} from './AddWorkoutPlanScreen.styles';
import type { AddWorkoutPlanScreenProps } from '../../../navigation/types';
import { useWorkoutStore } from '../../../stores/workoutStore';
import CustomDayForm from '../components/CustomDayForm';
import DayChipSelector from '../components/DayChipSelector';

type WorkoutPlanType = 'abcde' | 'weekdays' | 'custom';

const ABCDE_BASE = ['A', 'B', 'C', 'D', 'E'];
const WEEKDAYS_BASE = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
const WEEKDAYS_EXTRA = ['Sáb', 'Dom'];

const PLAN_OPTIONS: { type: WorkoutPlanType; label: string; description: string }[] = [
    { type: 'abcde', label: 'Treino ABCDE', description: 'Divisão por letras (A, B, C...)' },
    { type: 'weekdays', label: 'Seg a Sex', description: 'Divisão pelos dias da semana' },
    { type: 'custom', label: 'Personalizável', description: 'Crie seus próprios nomes' },
];

const AddWorkoutPlanScreen: React.FC<AddWorkoutPlanScreenProps> = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const startDraft = useWorkoutStore(state => state.startDraft);
    const [planType, setPlanType] = useState<WorkoutPlanType | null>(null);

    const [abcdeItems, setAbcdeItems] = useState(ABCDE_BASE);
    const [abcdeSelected, setAbcdeSelected] = useState<string[]>([]);

    const [weekdayItems, setWeekdayItems] = useState(WEEKDAYS_BASE);
    const [weekdaySelected, setWeekdaySelected] = useState<string[]>([]);

    const [customDays, setCustomDays] = useState<string[]>([]);
    const [customInput, setCustomInput] = useState('');
    const [customTitle, setCustomTitle] = useState('');

    const toggleAbcde = (item: string) => {
        const isExtra = !ABCDE_BASE.includes(item);
        if (abcdeSelected.includes(item)) {
            setAbcdeSelected(prev => prev.filter(i => i !== item));
            if (isExtra) {
                setAbcdeItems(prev => prev.filter(i => i !== item));
            }
        } else {
            setAbcdeSelected(prev => [...prev, item]);
        }
    };

    const addAbcdeItem = () => {
        const newItem = String.fromCharCode(65 + abcdeItems.length);
        setAbcdeItems(prev => [...prev, newItem]);
        setAbcdeSelected(prev => [...prev, newItem]);
    };

    const toggleWeekday = (item: string) => {
        const isExtra = !WEEKDAYS_BASE.includes(item);
        if (weekdaySelected.includes(item)) {
            setWeekdaySelected(prev => prev.filter(i => i !== item));
            if (isExtra) {
                setWeekdayItems(prev => prev.filter(i => i !== item));
            }
        } else {
            setWeekdaySelected(prev => [...prev, item]);
        }
    };

    const addWeekdayItem = () => {
        const extraIndex = weekdayItems.length - WEEKDAYS_BASE.length;
        if (extraIndex < WEEKDAYS_EXTRA.length) {
            const newItem = WEEKDAYS_EXTRA[extraIndex];
            setWeekdayItems(prev => [...prev, newItem]);
            setWeekdaySelected(prev => [...prev, newItem]);
        }
    };

    const confirmCustomDay = () => {
        if (!customInput.trim()) { return; }
        setCustomDays(prev => [...prev, customInput.trim()]);
        setCustomInput('');
    };

    const deleteCustomDay = (index: number) =>
        setCustomDays(prev => prev.filter((_, i) => i !== index));

    const renameCustomDay = (index: number, newName: string) =>
        setCustomDays(prev => prev.map((d, i) => (i === index ? newName : d)));

    const canAbcdeAddMore =
        abcdeSelected.length > 0 && abcdeSelected.length === abcdeItems.length;

    const canWeekdayAddMore =
        weekdaySelected.length > 0 &&
        weekdaySelected.length === weekdayItems.length &&
        weekdayItems.length < WEEKDAYS_BASE.length + WEEKDAYS_EXTRA.length;

    const hasDuplicateCustomDays = customDays.length > 0 &&
        new Set(customDays.map(d => d.toLowerCase())).size !== customDays.length;

    const canCreate =
        (planType === 'abcde' && abcdeSelected.length > 0) ||
        (planType === 'weekdays' && weekdaySelected.length > 0) ||
        (planType === 'custom' && customDays.length > 0 && customTitle.trim().length > 0 && !hasDuplicateCustomDays);

    const handleCreatePlan = () => {
        let days: string[] = [];
        let planName = '';

        if (planType === 'abcde') {
            const selected = abcdeItems.filter(i => abcdeSelected.includes(i));
            days = selected.map(d => `Treino ${d}`);
            planName = `Treino ${selected.join('')}`;
        } else if (planType === 'weekdays') {
            days = weekdayItems.filter(i => weekdaySelected.includes(i));
            planName = 'Treino Semanal';
        } else if (planType === 'custom') {
            days = customDays;
            planName = customTitle.trim();
        }

        startDraft(days, planName);
        navigation.navigate('AddWorkoutExercises', { days });
    };

    return (
        <Container>
            <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />

            <Header $topInset={insets.top}>
                <BackButton onPress={() => navigation.goBack()} accessibilityLabel="Voltar">
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.onSecondary} />
                </BackButton>
                <HeaderTitle>Novo Plano de Treino</HeaderTitle>
            </Header>

            <ScrollContent showsVerticalScrollIndicator={false}>
                <Content>
                    <SectionLabel>Tipo de treino</SectionLabel>

                    <RadioGroup>
                        {PLAN_OPTIONS.map(option => {
                            const isSelected = planType === option.type;
                            return (
                                <RadioOption
                                    key={option.type}
                                    $selected={isSelected}
                                    onPress={() => setPlanType(option.type)}
                                    accessibilityLabel={option.label}
                                    accessibilityState={{ selected: isSelected }}
                                >
                                    <RadioLeft>
                                        <RadioCircle $selected={isSelected}>
                                            {isSelected && <RadioDot />}
                                        </RadioCircle>
                                        <RadioTextGroup>
                                            <RadioLabel $selected={isSelected}>{option.label}</RadioLabel>
                                            <RadioDescription>{option.description}</RadioDescription>
                                        </RadioTextGroup>
                                    </RadioLeft>
                                </RadioOption>
                            );
                        })}
                    </RadioGroup>

                    {planType === 'abcde' && (
                        <Panel>
                            <PanelLabel>Selecione as divisões</PanelLabel>
                            <DayChipSelector
                                items={abcdeItems}
                                selected={abcdeSelected}
                                onToggle={toggleAbcde}
                                canAddMore={canAbcdeAddMore}
                                onAddMore={addAbcdeItem}
                            />
                        </Panel>
                    )}

                    {planType === 'weekdays' && (
                        <Panel>
                            <PanelLabel>Selecione os dias</PanelLabel>
                            <DayChipSelector
                                items={weekdayItems}
                                selected={weekdaySelected}
                                onToggle={toggleWeekday}
                                canAddMore={canWeekdayAddMore}
                                onAddMore={addWeekdayItem}
                            />
                        </Panel>
                    )}

                    {planType === 'custom' && (
                        <Panel>
                            <Input
                                label="Título da Ficha"
                                value={customTitle}
                                onChangeText={setCustomTitle}
                                placeholder="Ex: Meu Treino de Verão"
                                autoCapitalize="sentences"
                            />
                            <PanelLabel>Adicione seu treino</PanelLabel>
                            <CustomDayForm
                                days={customDays}
                                currentInput={customInput}
                                onChangeInput={setCustomInput}
                                onConfirm={confirmCustomDay}
                                onDelete={deleteCustomDay}
                                onRename={renameCustomDay}
                            />
                        </Panel>
                    )}

                    <Button
                        title="Criar Plano"
                        onPress={handleCreatePlan}
                        disabled={!canCreate}
                        style={{ marginTop: spacing.xl }}
                    />
                </Content>
            </ScrollContent>
        </Container>
    );
};

export default AddWorkoutPlanScreen;
