# Workout Store

**Arquivo:** `src/stores/workoutStore.ts`
**Data:** 2026-04-13

## Estado

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `plans` | `WorkoutPlan[]` | Planos de treino salvos |
| `draft` | `WorkoutPlan \| null` | Plano em criação (rascunho, local apenas) |
| `lastCompleted` | `{ planId, dayName } \| null` | Último dia de treino feito |
| `sessions` | `WorkoutSession[]` | Sessões de treino finalizadas |
| `isLoading` | `boolean` | Se há operação em andamento |
| `isPlansLoaded` | `boolean` | `true` depois que a primeira `loadPlans` terminou (sucesso ou erro). Usado para mostrar loader em vez de estado vazio (2026-12-21) |
| `isSessionsLoaded` | `boolean` | Idem para `loadSessions` (2026-12-21) |
| `error` | `string \| null` | Mensagem de erro da última operação |

## Ações Async (Supabase)

### `loadPlans(): Promise<void>`
- **O que faz:** Carrega todos os planos do usuário do Supabase (com dias, exercícios e rep schemes)
- **Service:** [workoutService](workout-service.md).getPlans()
- **Usada em:** AppNavigator (startup)

### `loadSessions(): Promise<void>`
- **O que faz:** Carrega todas as sessões de treino do Supabase
- **Service:** [workoutService](workout-service.md).getSessions()
- **Usada em:** AppNavigator (startup)

### `saveDraft(): Promise<boolean>`
- **O que faz:** Persiste o draft no Supabase (inserção multi-tabela), retorna `true` se sucesso. O draft não é descartado em caso de erro
- **Service:** [workoutService](workout-service.md).savePlan()
- **Usada em:** [AddWorkoutExercisesScreen](../telas/add-workout-exercises.md)

### `finishWorkout(session): Promise<boolean>`
- **O que faz:** Salva sessão de treino + cargas + tempos por exercício (`session.exerciseDurations`, desde 2026-12-21) + feedback no Supabase, atualiza `lastCompleted`. Aceita `session.feedback` opcional (intensidade, exercícios com dificuldade, comentário)
- **Service:** [workoutService](workout-service.md).saveSession()
- **Usada em:** [WorkoutFeedbackScreen](../telas/workout-feedback.md) (a [ActiveWorkoutScreen](../telas/active-workout.md) apenas pausa o cronômetro e navega — quem chama `finishWorkout` é a tela de feedback)

## Ações Sync (local)

### `startDraft(dayNames): void`
- **O que faz:** Inicializa rascunho com dias vazios
- **Usada em:** [AddWorkoutPlanScreen](../telas/add-workout-plan.md)

### `updateDraftDay(dayName, updater): void`
- **O que faz:** Atualiza um dia do rascunho via função updater
- **Usada em:** [WorkoutDayScreen](../telas/workout-day.md)

### `discardDraft(): void`
- **O que faz:** Descarta o rascunho sem salvar

### `startLastWorkout(): void`
- **O que faz:** Marca o primeiro dia do último plano como `lastCompleted`

### `updateExerciseTiming(updater): void`
- **O que faz:** Atualiza `activeWorkout.exerciseTimer` e/ou `activeWorkout.exerciseDurations` a partir do estado atual e persiste no AsyncStorage. Não faz nada sem treino ativo
- **Usada em:** hook `useExerciseTimer` (cronômetro por exercício da [ActiveWorkoutScreen](../telas/active-workout.md)) — adicionada em 2026-12-21

### `reset(): void`
- **O que faz:** Limpa todo o estado (usado no sign out)
- **Usada em:** [authStore](auth-store.md) (signOut)

## Persistência

Integrado com Supabase via [workoutService](workout-service.md). O `draft` permanece local (in-memory).

## Cronômetro por exercício (2026-12-21)

Campos opcionais no `ActiveWorkout` (opcionais para que treinos salvos antes continuem carregando):

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `exerciseTimer` | `{ groupId, accumulatedSeconds, resumedAt } \| null` | Cronômetro do accordion aberto. Tempo = `accumulatedSeconds + (agora - resumedAt)`; `resumedAt = null` quando pausado |
| `exerciseDurations` | `Record<exerciseId, number>` | Tempos registrados (segundos). Num par conjugado, os dois exercícios recebem o mesmo valor |

Lógica pura em `src/utils/exerciseTimer.ts` (testes em `__tests__/exerciseTimer.test.ts`); regras no hook `src/hooks/useExerciseTimer.ts`. As actions `pauseActiveWorkout`/`resumeActiveWorkout` não mexem nesses campos: quem pausa/retoma o cronômetro do exercício é o hook.
