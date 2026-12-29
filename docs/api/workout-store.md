# Workout Store

**Arquivo:** `src/stores/workoutStore.ts`
**Data:** 2026-04-13

## Estado

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `plans` | `WorkoutPlan[]` | Planos de treino salvos |
| `draft` | `WorkoutPlan \| null` | Plano em criação (rascunho, local apenas) |
| `lastCompleted` | `{ planId, dayName } \| null` | Último dia de treino feito. Preenchido pelo `loadSessions` a partir da sessão mais recente do Supabase (desde 2026-12-21) e atualizado pelo `finishWorkout` |
| `sessions` | `WorkoutSession[]` | Sessões de treino finalizadas |
| `activeWorkout` | `ActiveWorkout \| null` | Treino em andamento, persistido em AsyncStorage |
| `isLoading` | `boolean` | Se há operação em andamento |
| `isPlansLoaded` | `boolean` | `true` depois que a primeira `loadPlans` terminou (sucesso ou erro). Usado para mostrar loader em vez de estado vazio (2026-12-21) |
| `isSessionsLoaded` | `boolean` | Idem para `loadSessions` (2026-12-21) |
| `isActiveWorkoutHydrated` | `boolean` | `true` quando `hydrateActiveWorkout` terminou de ler o AsyncStorage (com ou sem treino). Volta a `false` no `reset`. Usado para tratar o toque na notificação de descanso só depois da hidratação (2026-12-21) |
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

### `setActiveExerciseWeight(weight, setSources?): void` (assinatura nova em 2026-12-29)
- Recebe o `ExerciseWeight` inteiro (carga, `note`, `setReps`, `rests`). A nota continua normalizada (trim; vazia = omitida).
- `setSources?: (number | null)[]` — índice antigo de cada série (null = adicionada no modal). Quando vem, `completedSets` do exercício é remapeado (`remapCompletedSets`): série marcada continua marcada mesmo se outra antes dela foi excluída. Usado pelo "Salvar" do modal; o pré-preenchimento não passa.

#### Histórico: `setActiveExerciseWeight(exerciseId, exerciseName, uniform, weights, note?)`
- Grava a carga do exercício no `activeWorkout.exerciseWeights` e no AsyncStorage.
- Desde 2026-12-23 aceita `note?: string` (observação do exercício, texto único). É gravada com trim; vazia ou `undefined` = o campo não é gravado. (A primeira versão do mesmo dia usava `notes?: string[]` por série.) Chamada pelo "Salvar" do modal de carga e pelo pré-preenchimento a partir da última sessão do mesmo plano + dia.

### `updateExerciseTiming(updater): void`
- **O que faz:** Atualiza `activeWorkout.exerciseTimers` e/ou `activeWorkout.exerciseDurations` a partir do estado atual e persiste no AsyncStorage. Não faz nada sem treino ativo
- **Usada em:** hook `useExerciseTimer` (cronômetro por exercício da [ActiveWorkoutScreen](../telas/active-workout.md)) — adicionada em 2026-12-21
- **Desde 2026-12-23 (F3/F4):** o patch (`ActiveTimingPatch`, em `src/utils/activeExercise.ts`) também pode trazer `activeGroupId` e `completedSets`. Um patch vazio (`{}`) não altera o estado nem regrava o AsyncStorage.

### `finishActiveExercise(group): void` (2026-12-23, F4)
- **Parâmetro:** `ProgressGroup = { id, exercises: { id, totalSets }[] }` (o accordion; num conjugado, os dois exercícios).
- **O que faz:** só se `group.id === activeGroupId`: marca todas as séries dos exercícios do grupo, grava o tempo do cronômetro em `exerciseDurations`, remove o cronômetro e zera `activeGroupId`. O descanso não é tocado. Persiste no AsyncStorage. Função pura: `finishExerciseProgress`.
- **Usada em:** `useBottomActions` ("Finalizar exercício" no rodapé da ActiveWorkoutScreen).

### `resetActiveExercise(group): void` (2026-12-23, F4)
- **O que faz:** só se `group.id === activeGroupId`: desmarca as séries dos exercícios do grupo (`completedSets[id] = []`), remove o cronômetro, apaga o tempo registrado e zera `activeGroupId`. **Não** mexe em `exerciseWeights` (cargas e observação) nem nos outros exercícios. Função pura: `resetExerciseProgress`.
- **Usada em:** `useBottomActions` ("Zerar exercício").

### `toggleActiveExercise` — removida em 2026-12-23
- Marcava/desmarcava todas as séries de um exercício pelo checkbox do header, que foi substituído pelo play (F3).

### `reset(): void`
- **O que faz:** Limpa todo o estado (usado no sign out)
- **Usada em:** [authStore](auth-store.md) (signOut)

### `pauseActiveWorkout(): void` / `resumeActiveWorkout(): void`
- **Pausar:** soma `now - resumedAt` em `accumulatedSeconds`, zera `resumedAt` e marca `isPaused`. Ignorado se já pausado
- **Retomar:** define `resumedAt = now` e desmarca `isPaused`. Ignorado se já rodando

### `startActiveRest(seconds): void` / `clearActiveRest(): void`
- **O que faz:** grava/limpa `activeWorkout.rest = { endsAt, totalSeconds, minimized: false }` e persiste
- **Usada em:** hook `useRestTimer` (ActiveWorkoutScreen). O hook chama `clearActiveRest` quando o tempo restante chega a 0
- **Notificações (desde 2026-12-21):** as actions não chamam o notifee diretamente. `src/services/restNotificationSync.ts` assina o store e agenda/cancela as notificações sempre que `rest.endsAt` muda (ver [notificationService](notification-service.md))

### `setActiveRestMinimized(minimized): void`
- **O que faz:** grava `activeWorkout.rest.minimized` e persiste. Não faz nada sem descanso ou se o valor já é o mesmo (2026-12-21, F2)
- **Usada em:** `useRestTimer` (`minimizeRest`/`expandRest`)

### `hydrateActiveWorkout(): Promise<void>`
- **O que faz:** lê `@gymtracker:active-workout`, normaliza com `normalizeStoredActiveWorkout` (migra o formato antigo) e regrava o formato novo

## Formato do `ActiveWorkout` (desde 2026-12-21)

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `planId`, `dayName`, `startedAt` | `string` | Identificação e início do treino |
| `accumulatedSeconds` | `number` | Soma dos trechos já encerrados por pausa (pode ser fracionário) |
| `resumedAt` | `string \| null` | ISO do início do trecho atual; `null` quando pausado |
| `rest` | `{ endsAt: string; totalSeconds: number; minimized: boolean } \| null` | Descanso em andamento. `minimized` (F2) indica o descanso recolhido no header; payloads antigos sem o campo carregam como `false` |
| `isPaused` | `boolean` | Treino pausado |
| `completedSets` | `Record<string, number[]>` | Séries concluídas por exercício |
| `exerciseWeights` | `Record<string, ExerciseWeight>` | Cargas por exercício. Desde 2026-12-23 cada `ExerciseWeight` pode ter `note?: string` (observação do exercício). Payloads com o formato antigo `notes: string[]` são convertidos na hidratação (`migrateStoredWeights`) |
| `activeGroupId` | `string \| null` | Desde 2026-12-23 (F3): id do grupo (accordion) cujo play foi apertado; `null` = nenhum. Payloads antigos sem o campo (ou com valor que não é string) carregam como `null` |

O campo `elapsedSeconds` (contador `+1/s`) foi removido. O store **não roda mais ticker**: o tempo é derivado pelas funções puras de `src/utils/workoutTimer.ts` (`computeElapsedSeconds`, `computeRestRemainingSeconds`), e os hooks `useElapsedSeconds`/`useRestTimer` re-renderizam a cada 1s e no `AppState` `active` (via `useClockTick`).

**Migração:** um objeto antigo com `elapsedSeconds` vira `accumulatedSeconds = elapsedSeconds`; se não estava pausado, `resumedAt = now` (o tempo com o app fechado no formato antigo é desconhecido). Descanso expirado é descartado na hidratação. Campos desconhecidos são preservados.

## Persistência

Integrado com Supabase via [workoutService](workout-service.md). O `draft` permanece local (in-memory).

## Cronômetro por exercício (2026-12-21)

Campos opcionais no `ActiveWorkout` (opcionais para que treinos salvos antes continuem carregando):

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `exerciseTimers` | `Record<groupId, { groupId, accumulatedSeconds, resumedAt }>` | Cronômetros dos exercícios em andamento. Desde 2026-12-23 (F3) **só o do `activeGroupId` corre**; os outros ficam pausados com o tempo acumulado (antes, vários corriam ao mesmo tempo). Tempo = `accumulatedSeconds + (agora - resumedAt)`; `resumedAt = null` quando pausado |
| `exerciseTimer` | `{ groupId, accumulatedSeconds, resumedAt } \| null` | **Legado** (um cronômetro só). Lido por `readExerciseTimers` e convertido para `exerciseTimers`; zerado na próxima escrita |
| `exerciseDurations` | `Record<exerciseId, number>` | Tempos registrados (segundos). Num par conjugado, os dois exercícios recebem o mesmo valor |

Lógica pura em `src/utils/exerciseTimer.ts` e `src/utils/exerciseDurations.ts` (testes em `__tests__/exerciseTimer.test.ts`) e, desde 2026-12-23, as regras do exercício ativo em `src/utils/activeExercise.ts` (`__tests__/activeExercise.test.ts`); regras no hook `src/hooks/useExerciseTimer.ts`. As actions `pauseActiveWorkout`/`resumeActiveWorkout` não mexem nesses campos: quem pausa/retoma o cronômetro do exercício é o hook.
