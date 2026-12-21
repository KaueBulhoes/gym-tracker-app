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
| Store     | `src/stores/workoutStore.ts`                                      | Gerencia treino ativo persistido (`activeWorkout`), descanso, pausa/retomada/cancelamento e `finishWorkout()` |
| Utils     | `src/utils/workoutTimer.ts`                                       | Funções puras de tempo (decorrido, descanso restante) e migração do formato salvo |
| Hooks     | `src/hooks/useElapsedSeconds.ts`, `useRestTimer.ts`, `useClockTick.ts` | Re-render a cada 1s e ao voltar ao primeiro plano; o tempo vem dos timestamps |
| Modal     | `src/screens/Workout/components/RestTimerModal/`                  | Modal do descanso |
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
- Estado salvo: plano/dia, `startedAt`, `accumulatedSeconds`, `resumedAt`, `rest`, `isPaused`, séries concluídas e cargas
- Desde 2026-12-21 o cronômetro e o descanso são calculados por timestamp: continuam corretos em segundo plano, com a tela desligada e com o app fechado (se não pausado)
- `durationSeconds` da sessão = `computeElapsedSeconds(activeWorkout, Date.now())`, o mesmo valor do cronômetro
- Treinos salvos no formato antigo (`elapsedSeconds`) são migrados na hidratação. Detalhes em [workoutStore](../api/workout-store.md)
