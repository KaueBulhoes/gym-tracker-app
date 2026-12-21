import React, { useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, SectionList, StatusBar } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import Button from '../../../components/Button';
import ChipSelect from '../../../components/ChipSelect';
import { EXERCISE_KIND_LABELS, MUSCLE_GROUP_LABELS, MUSCLE_GROUP_ORDER } from '../../../constants';
import type { ExercisesScreenProps } from '../../../navigation/types';
import { useExerciseStore } from '../../../stores/exerciseStore';
import type { CatalogExercise, MuscleGroup } from '../../../types/exercise';
import ExerciseDetailModal from '../components/ExerciseDetailModal';
import {
  BackButton,
  Container,
  ExerciseDetail,
  ExerciseInfo,
  ExerciseName,
  ExerciseRow,
  FilterScroll,
  Header,
  HeaderCount,
  HeaderTitle,
  KindBadge,
  KindBadgeText,
  ListFooter,
  SectionCount,
  SectionHeader,
  SectionTitle,
  StateContainer,
  StateText,
} from './ExercisesScreen.styles';

const ALL_FILTER = 'all';

type ExerciseSection = {
  key: MuscleGroup;
  title: string;
  data: CatalogExercise[];
};

const buildSections = (catalog: CatalogExercise[]): ExerciseSection[] =>
  MUSCLE_GROUP_ORDER.map(group => ({
    key: group,
    title: MUSCLE_GROUP_LABELS[group],
    data: catalog.filter(exercise => exercise.muscleGroup === group),
  })).filter(section => section.data.length > 0);

const ExercisesScreen: React.FC<ExercisesScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const catalog = useExerciseStore(state => state.catalog);
  const isLoading = useExerciseStore(state => state.isLoading);
  const error = useExerciseStore(state => state.error);
  const loadCatalog = useExerciseStore(state => state.loadCatalog);
  const [filter, setFilter] = useState<string>(ALL_FILTER);
  const [selectedExercise, setSelectedExercise] = useState<CatalogExercise | null>(null);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const sections = useMemo(() => buildSections(catalog), [catalog]);

  const filterItems = useMemo(
    () => [
      { value: ALL_FILTER, label: 'Todos' },
      ...sections.map(section => ({ value: section.key, label: section.title })),
    ],
    [sections],
  );

  const visibleSections = filter === ALL_FILTER
    ? sections
    : sections.filter(section => section.key === filter);

  const renderContent = () => {
    if (isLoading && catalog.length === 0) {
      return (
        <StateContainer>
          <ActivityIndicator size="large" color={colors.primary} />
        </StateContainer>
      );
    }

    if (error && catalog.length === 0) {
      return (
        <StateContainer>
          <StateText>{error}</StateText>
          <Button title="Tentar novamente" onPress={() => loadCatalog(true)} />
        </StateContainer>
      );
    }

    if (catalog.length === 0) {
      return (
        <StateContainer>
          <StateText>Nenhum exercício cadastrado na base ainda.</StateText>
        </StateContainer>
      );
    }

    return (
      <>
        <FilterScroll>
          <ChipSelect items={filterItems} selected={filter} onSelect={setFilter} wrap={false} />
        </FilterScroll>
        <SectionList
          sections={visibleSections}
          keyExtractor={item => item.id}
          stickySectionHeadersEnabled
          refreshing={isLoading}
          onRefresh={() => loadCatalog(true)}
          renderSectionHeader={({ section }) => (
            <SectionHeader>
              <SectionTitle>{section.title}</SectionTitle>
              <SectionCount>{section.data.length} exercícios</SectionCount>
            </SectionHeader>
          )}
          renderItem={({ item }) => {
            const isCompound = item.exerciseKind === 'compound';
            return (
              <ExerciseRow
                onPress={() => setSelectedExercise(item)}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.targetMuscle}, ${item.equipment}, ${EXERCISE_KIND_LABELS[item.exerciseKind]}`}
                accessibilityHint="Abre os detalhes e instruções do exercício"
              >
                <ExerciseInfo>
                  <ExerciseName>{item.name}</ExerciseName>
                  <ExerciseDetail>{item.targetMuscle} · {item.equipment}</ExerciseDetail>
                </ExerciseInfo>
                <KindBadge $compound={isCompound}>
                  <KindBadgeText $compound={isCompound}>
                    {EXERCISE_KIND_LABELS[item.exerciseKind]}
                  </KindBadgeText>
                </KindBadge>
              </ExerciseRow>
            );
          }}
          ListFooterComponent={ListFooter}
        />
      </>
    );
  };

  return (
    <Container>
      <StatusBar barStyle="light-content" backgroundColor={colors.secondaryDark} />

      <Header $topInset={insets.top}>
        <BackButton onPress={() => navigation.goBack()} accessibilityLabel="Voltar">
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.onSecondary} />
        </BackButton>
        <HeaderTitle>Exercícios</HeaderTitle>
        {catalog.length > 0 && <HeaderCount>{catalog.length}</HeaderCount>}
      </Header>

      {renderContent()}

      <ExerciseDetailModal
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </Container>
  );
};

export default ExercisesScreen;
