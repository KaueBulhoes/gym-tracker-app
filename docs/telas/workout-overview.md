# Tela: Visão do Treino (WorkoutOverview)

**Arquivo:** `src/screens/Workout/WorkoutOverviewScreen/WorkoutOverviewScreen.tsx`
**Data:** 2026-12-29

## O que o usuário faz

Vê o resumo de um dia de treino antes de começar. Abre pela seta → do card do dia em "Meus Treinos" na [Home](home.md). Inspirada na tela "Rotina" do GymRats.

De cima para baixo:
1. **Resumo** — card com o nome do dia, a descrição em fonte menor e a quantidade de exercícios.
2. **Iniciar Treino** — botão amarelo. Vira "Retomar treino" se este dia já está em andamento. Com outro dia em andamento, abre o `ActiveWorkoutConflictModal` (igual ao play da Home).
3. **Estatísticas** — card dividido em três colunas:
   - **Concluído** — quantas vezes o dia foi concluído (`3×`).
   - **Tempo médio** — média da duração das sessões (`45 min`, `1h 05min`).
   - **Último treino** — `hoje`, `ontem`, `há 5d` (até 6 dias), depois `dd/mm` (ou `dd/mm/aa` em outro ano). Sem sessões: `-`.
4. **Exercícios** — uma linha por exercício: nome em cima e `Séries: 4 x 8-10` embaixo. Exercícios conjugados mostram `· conjugado com {outro}`.

Se o plano ou o dia não existir mais (ex.: ficha apagada), mostra "Treino não encontrado.".

## Dados e integrações

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useWorkoutStore.plans` | Store | Dia do plano (nome, descrição, exercícios) |
| `useWorkoutStore.sessions` | Store | Sessões salvas, para as estatísticas |
| `useStartWorkout` | Hook | Começar / retomar / conflito com outro dia em andamento (compartilhado com a Home) |
| `utils/workoutDayStats.ts` | Util | `buildWorkoutDayStats`, `formatAverageDuration`, `formatLastWorkout` (testados) |
| `workout_sessions` | Tabela | Lida indiretamente via `sessions` do store (nenhuma query nova) |

## Componentes usados

- `Button` — "Iniciar Treino" / "Retomar treino"
- `WorkoutStatsBar` (`src/screens/Workout/components/WorkoutStatsBar/`) — card com colunas valor + rótulo
- `ActiveWorkoutConflictModal` (`src/components/`, movido da Home em 2026-12-29)

## Navegação

- **Vem de:** [Home](home.md) (seta → do card do dia). Rota `WorkoutOverview: { planId, dayName }`.
- **Vai para:** [Treino Ativo](active-workout.md) ("Iniciar Treino") | Home (voltar)
