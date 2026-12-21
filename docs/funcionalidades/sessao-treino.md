# Sessão de Treino

**Status:** Implementada
**Data:** 2026-04-14

## O que faz

Permite ao usuário executar um treino em tempo real com cronômetro, registrar cargas por exercício (uniforme ou por série), usar timer de descanso entre séries, pausar/retomar, cancelar treino e finalizar salvando toda a sessão no store.

O progresso do treino ativo é persistido localmente para evitar perda ao sair da tela ou reabrir o app.

## Composição

| Camada    | Arquivo                                                           | Descrição                                                                                                   |
| --------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tela      | `src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx` | Cronômetro, lista de exercícios, modais de descanso e carga                                                 |
| Store     | `src/stores/workoutStore.ts`                                      | Gerencia treino ativo persistido (`activeWorkout`), ticker, pausa/retomada/cancelamento e `finishWorkout()` |
| Tipos     | `src/types/workout.ts`                                            | `WorkoutSession`, `ExerciseWeight`, `ActiveWorkout`                                                         |
| Home      | `src/screens/Home/HomeScreen/HomeScreen.tsx`                      | Botões de navegação para iniciar ou retomar treino                                                          |
| Navegação | `src/navigation/AppNavigator/AppNavigator.tsx`                    | Reidrata treino ativo salvo no bootstrap                                                                    |

## Fluxo

```
Home (botão Começar ou accordion) → ActiveWorkout (novo ou retomado)
ActiveWorkout → Pausar/Retomar (mantém progresso)
ActiveWorkout → Cancelar (descarta progresso, sem salvar sessão)
ActiveWorkout → Finalizar (pausa cronômetro) → WorkoutFeedback → Home
```

A finalização é um fluxo de duas telas: o botão Finalizar pausa o cronômetro e navega para [Feedback do Treino](feedback-treino.md), onde a sessão é efetivamente salva (sessão + cargas + feedback numa única operação).

## Dados salvos por sessão

- `id`, `planId`, `dayName`
- `startedAt`, `finishedAt`, `durationSeconds`
- `exerciseWeights[]` — carga por exercício (uniforme ou por série)
- `lastCompleted` é atualizado automaticamente ao finalizar

## Persistência local

- Chave AsyncStorage: `@gymtracker:active-workout`
- Estado salvo: plano/dia, `startedAt`, `elapsedSeconds`, `isPaused`, séries concluídas e cargas
- O cronômetro continua enquanto o app está aberto (mesmo fora da tela) e para ao encerrar o app

## Tempo por exercício (2026-12-21)

- Cada exercício (ou par conjugado) tem um mini-cronômetro que começa ao abrir o accordion e é registrado ao concluir. Regras em [ActiveWorkoutScreen](../telas/active-workout.md#mini-cronômetro-por-exercício-f1).
- Estado persistido no `activeWorkout`: `exerciseTimer` (cronômetro em andamento) e `exerciseDurations` (tempos registrados por `exerciseId`).
- Ao concluir na [tela de Feedback](feedback-treino.md), `buildSessionExerciseDurations` converte os tempos para `WorkoutSession.exerciseDurations` (por nome do exercício) e o `saveSession` grava em [workout_session_exercise_times](../banco/workout-session-exercise-times.md).
- Exercícios sem tempo não geram linha.
- Desmarcar um exercício concluído pede confirmação e descarta o tempo (F7). O modal de carga fecha sem salvar (F5).

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Util | `src/utils/exerciseTimer.ts` | Cálculo por timestamp, pausa/retomada, registro/descarte, conversão para a sessão |
| Hook | `src/hooks/useExerciseTimer.ts` | Regras: abrir → inicia, fechar → zera, concluir → registra, treino pausado → pausa |
| Componente | `src/screens/Workout/components/ExerciseTimerBadge/` | Exibição do mini-cronômetro |
