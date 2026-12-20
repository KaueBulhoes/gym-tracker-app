import React from 'react';
import { Linking, Modal } from 'react-native';
import {
  EQUIPMENT_CATEGORY_LABELS,
  EXERCISE_KIND_LABELS,
  MUSCLE_GROUP_LABELS,
} from '../../../../constants';
import type { CatalogExercise } from '../../../../types/exercise';
import {
  ModalCard,
  ModalItemMarker,
  ModalItemRow,
  ModalItemText,
  ModalOverlay,
  ModalScroll,
  ModalSectionTitle,
  ModalSubtitle,
  ModalTitle,
  SourceLink,
  SourceText,
} from './ExerciseDetailModal.styles';

interface ExerciseDetailModalProps {
  // null = modal fechado
  exercise: CatalogExercise | null;
  onClose: () => void;
}

interface ItemListProps {
  title: string;
  items: string[];
  numbered: boolean;
}

const ItemList: React.FC<ItemListProps> = ({ title, items, numbered }) => (
  <>
    <ModalSectionTitle>{title}</ModalSectionTitle>
    {items.map((item, index) => (
      <ModalItemRow key={`${index}-${item.slice(0, 16)}`}>
        <ModalItemMarker>{numbered ? `${index + 1}.` : '•'}</ModalItemMarker>
        <ModalItemText>{item}</ModalItemText>
      </ModalItemRow>
    ))}
  </>
);

const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({ exercise, onClose }) => {
  const hasInstructions = !!exercise && (exercise.preparation.length > 0 || exercise.execution.length > 0);

  const openSource = () => {
    if (exercise?.sourceUrl) { Linking.openURL(exercise.sourceUrl); }
  };

  return (
    <Modal
      visible={exercise !== null}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <ModalOverlay onPress={onClose} accessibilityLabel="Fechar detalhes do exercício">
        <ModalCard onStartShouldSetResponder={() => true}>
          {exercise && (
            <>
              <ModalTitle>{exercise.name}</ModalTitle>
              <ModalSubtitle>
                {MUSCLE_GROUP_LABELS[exercise.muscleGroup]} · {exercise.equipment} ·{' '}
                {EQUIPMENT_CATEGORY_LABELS[exercise.equipmentCategory]} · {EXERCISE_KIND_LABELS[exercise.exerciseKind]}
              </ModalSubtitle>

              <ModalScroll showsVerticalScrollIndicator={false}>
                <ItemList title="Músculo alvo" items={[exercise.targetMuscle]} numbered={false} />

                {exercise.secondaryMuscles.length > 0 && (
                  <ItemList title="Músculos secundários" items={[exercise.secondaryMuscles.join(', ')]} numbered={false} />
                )}

                {!hasInstructions && (
                  <ItemList
                    title="Como fazer"
                    items={['Instruções ainda não disponíveis para este exercício.']}
                    numbered={false}
                  />
                )}

                {exercise.preparation.length > 0 && (
                  <ItemList title="Preparação" items={exercise.preparation} numbered />
                )}

                {exercise.execution.length > 0 && (
                  <ItemList title="Execução" items={exercise.execution} numbered />
                )}

                {exercise.tips.length > 0 && (
                  <ItemList title="Dicas" items={exercise.tips} numbered={false} />
                )}

                {exercise.sourceUrl && (
                  <SourceLink
                    onPress={openSource}
                    accessibilityRole="link"
                    accessibilityLabel="Abrir referência do exercício no ExRx.net"
                  >
                    <SourceText>Referência: ExRx.net</SourceText>
                  </SourceLink>
                )}
              </ModalScroll>
            </>
          )}
        </ModalCard>
      </ModalOverlay>
    </Modal>
  );
};

export default ExerciseDetailModal;
