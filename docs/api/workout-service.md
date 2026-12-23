# Workout Service

**Arquivo:** `src/services/workoutService.ts`
**Data:** 2026-04-13

## Funções

### `getPlans(): Promise<WorkoutPlan[]>`
- **O que faz:** Busca todos os planos do usuário com dias, exercícios e rep schemes aninhados
- **Tabelas:** `workout_plans`, `workout_plan_days`, `workout_plan_exercises`, `exercise_rep_schemes` (SELECT com nested select)
- **Usada em:** [workoutStore](workout-store.md) (`loadPlans`)

### `savePlan(draft: WorkoutPlan): Promise<WorkoutPlan>`
- **O que faz:** Persiste um plano completo no banco em inserções sequenciais
- **Tabelas:** `workout_plans` (INSERT), `workout_plan_days` (INSERT), `workout_plan_exercises` (INSERT + UPDATE para conjugated_id), `exercise_rep_schemes` (INSERT)
- **Fluxo:**
  1. INSERT plan → UUID
  2. INSERT days com plan_id → UUIDs
  3. INSERT exercises com day_id (conjugated_id=null) → UUIDs
  4. UPDATE exercises que possuem conjugatedId (mapa localId → UUID)
  5. INSERT rep_schemes com exercise_id
  6. Re-fetch completo do plano para retornar dados consistentes
- **Usada em:** [workoutStore](workout-store.md) (`saveDraft`)

### `getSessions(): Promise<WorkoutSession[]>`
- **O que faz:** Busca todas as sessões de treino do usuário com cargas e feedback
- **Tabelas:** `workout_sessions`, `workout_session_weights`, `workout_session_feedback` (SELECT com nested select)
- **Usada em:** [workoutStore](workout-store.md) (`loadSessions`)

### `setActivePlan(planId: string): Promise<WorkoutPlan[]>`
- **O que faz:** Desativa o plano ativo atual e ativa o plano alvo. Re-fetch todos os planos
- **Tabelas:** `workout_plans` (UPDATE)
- **Usada em:** [workoutStore](workout-store.md) (`setActivePlan`)

### `renewPlan(planId: string, days: number): Promise<void>`
- **O que faz:** Renova a ficha com nova duração e data de expiração
- **Tabelas:** `workout_plans` (UPDATE: duration_days, expires_at, expiry_dismissed)
- **Usada em:** [workoutStore](workout-store.md) (`renewPlan`)

### `dismissExpiry(planId: string): Promise<void>`
- **O que faz:** Marca o aviso de vencimento como dispensado
- **Tabelas:** `workout_plans` (UPDATE: expiry_dismissed)
- **Usada em:** [workoutStore](workout-store.md) (`dismissExpiry`)

### `saveSession(session: WorkoutSession): Promise<WorkoutSession>`
- **O que faz:** Salva uma sessão de treino finalizada com cargas e feedback opcional
- **Tabelas:** `workout_sessions` (INSERT), `workout_session_weights` (INSERT), [`workout_session_exercise_times`](../banco/workout-session-exercise-times.md) (INSERT — desde 2026-12-21, quando há tempos), `workout_session_feedback` (INSERT — quando `session.feedback` está presente)
- **Fluxo (desde 2026-12-23, B4):** no máximo **2 idas e voltas em série** no caminho feliz
  1. `user_id` lido da sessão local (`getSession()`, sem ida ao servidor de Auth, exceto se o token expirou e precisar de refresh)
  2. `id` da sessão gerado no app e **determinístico**: `buildSessionId(userId, startedAt)` (`src/utils/sessionId.ts`, uuid com hash de 128 bits). INSERT session com esse `id`. Se der `23505` (uma tentativa anterior chegou ao banco, mas a resposta se perdeu), apaga a linha antiga (o CASCADE limpa os filhos) e insere de novo
  3. INSERTs filhos **em paralelo** (`Promise.all`): weights, tempos por exercício (só exercícios cronometrados) e feedback (só se `session.feedback != null`)
  4. **Sem re-fetch:** o retorno é montado por `buildSavedSession(session, sessionRow)` (`src/utils/savedSession.ts`). O servidor só gera `id`/`created_at` da sessão; nos filhos, o único campo gerado é o `id` da linha, que o app não usa (cargas são casadas por `exerciseName`). Por isso, `exerciseWeights[].exerciseId` da sessão recém-salva fica com o id local do exercício (na próxima carga do histórico volta a ser o id da linha, como antes)
- **Falha e rollback (revisto em 2026-12-23):** o rollback (DELETE da sessão, CASCADE nos filhos) só é enviado quando o **servidor respondeu** a um insert filho com erro de banco (código preenchido). O `Promise.all` espera todos os filhos, então nenhum deles fica em trânsito. Em timeout, abort ou falha de rede (código vazio), **nenhum rollback é enviado**: um DELETE atrasado da tentativa 1 poderia chegar depois que o retry deu certo pelo caminho do `23505` e apagar a sessão nova junto com os filhos. A sessão que sobrar é substituída no retry (`23505` → DELETE → INSERT), porque o `id` é determinístico. O próprio rollback usa o `signal` da operação, então fica limitado aos 15s
- **Risco residual (documentado):** um insert filho da tentativa 1 que ficou em trânsito por mais tempo que o intervalo até o retry pode chegar ao banco **depois** do DELETE + INSERT da tentativa 2. Ele grudaria na sessão nova e duplicaria aquela linha (ex.: duas linhas de carga do mesmo exercício). O mesmo vale para um DELETE de rollback já enviado quando o timeout aborta. O cliente não consegue ordenar isso no servidor. Na prática, exige uma requisição presa por mais de 15s seguida de um retry manual
- **Follow-up sugerido (não implementado):** RPC atômica `save_workout_session(payload jsonb)` no Postgres, com `insert ... on conflict (id) do nothing` na sessão e os filhos na mesma transação. Ela elimina o rollback no cliente e o risco residual acima, e reduz o salvamento a 1 ida e volta. Exige migration e documentação em `docs/banco/`
- **Timeout:** a operação inteira é abortada após `SAVE_SESSION_TIMEOUT_MS` (15s) via `AbortController` (`.abortSignal()` em cada query e `raceAbort` no passo de auth). Lança `AppError('TIMEOUT', 'A conexão está lenta. Seu treino continua salvo no aparelho, tente de novo.')` (`mapTimeoutError`)
- **Rede:** falha de fetch (`Network request failed`) agora vira `AppError('NETWORK_ERROR', 'Sem conexão com a internet')` em `mapDatabaseError`
- **Medição:** em dev (`__DEV__`), `createStepTimer` loga o tempo de cada etapa (`[saveSession] insert session: 412ms (total 430ms)`)
- **Atenção:** exige a migration [007](../banco/migrations/007_workout_session_exercise_times.sql). Sem ela, salvar uma sessão com tempos falha
- **Usada em:** [workoutStore](workout-store.md) (`finishWorkout`), invocada a partir de [WorkoutFeedbackScreen](../telas/workout-feedback.md)

## Regras de negócio

- Obtém `user_id` da sessão local via `supabase.auth.getSession()` (desde 2026-12-23; antes `getUser()`, que fazia uma ida ao servidor de Auth a cada operação). Decisão: [ADR-005](../decisoes/adr-005-user-id-sessao-local.md). O RLS continua barrando qualquer `user_id` que não seja o `auth.uid()` do JWT enviado
- RLS garante isolamento por usuário em todas as tabelas
- O draft não é descartado em caso de erro na persistência (o usuário pode tentar novamente)
- Supabase JS não suporta transações; no `saveSession` um erro de banco num filho faz rollback da sessão (CASCADE nos filhos); timeout e falha de rede não fazem rollback (o retry substitui a linha). Nos planos, se falhar no meio, dados órfãos ficam no banco (inofensivos)
- Ao salvar novo plano, desativa o plano ativo anterior automaticamente (finished_at = NOW)
- `savePlan` agora inclui `name`, `is_active`, `duration_days`, `expires_at`
- Conversão snake_case/camelCase via [caseMapper](case-mapper.md)
- Erros mapeados via `mapDatabaseError`
