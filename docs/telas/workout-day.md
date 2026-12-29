# Tela: Dia do Treino

**Arquivo:** `src/screens/Workout/WorkoutDayScreen/WorkoutDayScreen.tsx`
**Data:** 2026-04-28

## O que o usuário faz

Configura os exercícios de um dia específico do plano de treino. Todas as alterações são salvas automaticamente no rascunho do plano (store). Pode:

- Ativar descanso padrão entre exercícios (com tempo em segundos)
- Adicionar exercícios via dialog modal com nome, séries, repetições e observações
- Alternar entre repetições fixas e personalizadas (drop set) com múltiplos blocos séries/reps
- Marcar exercícios como conjugados (dois exercícios vinculados)
- Definir descanso individual por exercício (quando descanso padrão está desativado)
- Editar exercício existente por botão dedicado no card (ícone de lápis)
- Editar carga (kg) por exercício dentro do modal
- Fechar modal ao tocar fora (mesmo comportamento do botão Cancelar, sem salvar)
- Exibir modal respeitando Safe Area no topo e na base
- Remover exercícios da lista

## Dados e integrações

| Recurso                          | Tipo  | Descrição                               |
| -------------------------------- | ----- | --------------------------------------- |
| `route.params.day`               | Param | Nome do dia (ex: "Treino A", "Segunda") |
| `useWorkoutStore.draft`          | Store | Lê exercícios e descanso padrão do dia  |
| `useWorkoutStore.updateDraftDay` | Store | Persiste alterações no rascunho         |

## Componentes usados

- `ToggleSection` — seção de descanso padrão com Switch e input de segundos
- `ExerciseCard` — card de exercício com nome, meta (séries x reps + carga), tags e notas
- Ações do card — botões de editar (lápis) e excluir (lixeira vermelha)
- ~~`ConjugatedRail/HookTop/HookBottom` — conector visual bracket entre exercícios conjugados~~ (removido em 2026-12-29)
- `PlanExerciseCard` / `ConjugatedPair` — card do exercício e par conjugado lado a lado (desde 2026-12-29; antes os cards e badges "drop set" / "conjugado" ficavam inline na tela)
- Dialog modal — form completo para adicionar exercício ou conjugado

## Navegação

- **Vem de:** [Adicionar Exercícios](add-workout-exercises.md)
- **Vai para:** — (volta para a tela anterior, dados persistem no store)

## Atualização 2026-12-23 — teclado (B1)

- A tela (`Container`) virou um `KeyboardAvoidingView` com `behavior="padding"`: os inputs da tela (descrição, descanso padrão) ficam acima do teclado.
- O diálogo de exercício ("Nova Serie" / "Exercicio Conjugado") passou a usar o [`KeyboardAwareModal`](../../src/components/KeyboardAwareModal/KeyboardAwareModal.tsx). Antes era `behavior='height'` no Android, o mesmo padrão que quebrava o login, e tinha `style` inline (`flex: 1`, paddings). O card (`Dialog`, `max-height: 80%` + `flex-shrink`) encolhe acima do teclado e o conteúdo rola no `DialogScroll`.

## Atualização 2026-12-29 — conjugados lado a lado

- Saiu a linha tracejada à esquerda dos cards que ligava os exercícios conjugados. Ela reservava 18px + gap em **todos** os cards, mesmo sem conjugado.
- Um par conjugado (bi-set) agora aparece **lado a lado na mesma linha**: dois cards compactos (quase quadrados, `min-height` 140px) com **borda tracejada roxa**, ligados no meio por um traço tracejado. Não há scroll horizontal: cada card ocupa metade da largura.
- No card compacto o conteúdo fica empilhado: halter + editar/excluir no topo, nome (até 3 linhas), esquema, carga e descanso em linhas separadas, tag "drop set" e observação (até 2 linhas).
- A tag "conjugado" saiu (uma versão intermediária do mesmo dia punha a tag nos dois exercícios): o layout já mostra o par.
- O agrupamento usa `buildGroups` (`src/utils/exerciseGroups.ts`), a mesma regra do treino ativo.

| Componente | Descrição |
|------------|-----------|
| [`PlanExerciseCard`](../../src/screens/Workout/components/PlanExerciseCard/PlanExerciseCard.tsx) | Card do exercício no editor; `variant` `full` (linha inteira) ou `compact` (metade de um par) |
| [`ConjugatedPair`](../../src/screens/Workout/components/ConjugatedPair/ConjugatedPair.tsx) | Linha com os dois cards e o conector tracejado (traços como `View`s; borda tracejada de um lado só não desenha direito no Android) |
