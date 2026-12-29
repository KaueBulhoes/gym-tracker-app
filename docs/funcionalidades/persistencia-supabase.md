# Persistência Supabase

**Status:** Implementada
**Data:** 2026-04-13

## O que faz

Todos os dados do usuário (perfil, planos de treino, sessões de treino e cargas) são persistidos no Supabase. O app carrega os dados ao iniciar e salva automaticamente a cada operação. Ao fazer logout, os stores são limpos.

## Composição

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Service | `src/services/profileService.ts` | CRUD do perfil (get, create, update) |
| Service | `src/services/workoutService.ts` | CRUD de planos e sessões (inserção multi-tabela) |
| Store | `src/stores/profileStore.ts` | Estado do perfil com loading/error + async actions |
| Store | `src/stores/workoutStore.ts` | Estado de treinos com loading/error + async actions |
| Store | `src/stores/authStore.ts` | Reset dos stores no signOut |
| Service | `src/services/exerciseService.ts` | Leitura do catálogo global de exercícios |
| Store | `src/stores/exerciseStore.ts` | Catálogo de exercícios em memória (carrega 1x por sessão) |
| Util | `src/utils/exerciseMapper.ts` | Row de `exercises` → `CatalogExercise` |
| Util | `src/utils/caseMapper.ts` | Conversão snake_case ↔ camelCase + datas BR ↔ ISO |
| Types | `src/types/database.ts` | Tipos das rows do banco (snake_case) |
| Nav | `src/navigation/AppNavigator/AppNavigator.tsx` | Carrega dados no startup, mostra loading |

## Tabelas Supabase envolvidas

- `profiles` — perfil do usuário (onboarding + settings)
- `workout_plans` — planos de treino
- `workout_plan_days` — dias de cada plano
- `workout_plan_exercises` — exercícios de cada dia
- `exercise_rep_schemes` — blocos de reps para drop sets
- `workout_sessions` — sessões finalizadas
- `workout_session_weights` — cargas por exercício e, desde 2026-12-23, observação do exercício (`note text`, migration 010; desde 2026-12-29 também `set_reps text[]` e `rests text[]` quando o usuário altera séries ou descanso no modal, migration 011; `notes text[]` da migration 009 está depreciada, só lida como fallback; ver [workout_session_weights](../banco/workout-session-weights.md))
- `workout_session_exercise_times` — tempo de execução por exercício (2026-12-21, migration 007), ver [workout_session_exercise_times](../banco/workout-session-exercise-times.md)
- `exercises` — catálogo global de exercícios (somente leitura, populado por seed), ver [exercises](../banco/exercises.md)
- Storage `app-releases` — APKs + `latest.json` lidos pela [atualização do app](atualizacao-app.md) (2026-12-21, migration 008), ver [app-releases](../banco/storage-app-releases.md)

## Fluxo de dados

1. **Startup:** AppNavigator carrega profile, plans e sessions em paralelo
2. **Onboarding:** saveProfile → INSERT profiles → navega para Home
3. **Criar plano:** draft local → saveDraft → INSERT sequencial (plan → days → exercises → schemes) → re-fetch
4. **Treinar:** finishWorkout → INSERT session + weights (com `note` por exercício desde 2026-12-23; `set_reps`/`rests` só quando alterados, desde 2026-12-29) + tempos por exercício (desde 2026-12-21) + feedback
   - Desde 2026-12-23 (B4): INSERT session com `id` determinístico (usuário + `startedAt`) → INSERTs filhos (weights, tempos, feedback) **em paralelo** → sem re-fetch. Timeout de 15s para a operação inteira; rollback da sessão (CASCADE) só quando o servidor responde erro num filho (timeout e falha de rede não enviam rollback) e o `activeWorkout` continua no aparelho (AsyncStorage) para tentar de novo. Um retry nunca duplica a sessão (mesmo `id`; um `23505` substitui a linha antiga). Detalhes em [workoutService](../api/workout-service.md#savesessionsession-workoutsession-promiseworkoutsession)
5. **Catálogo de exercícios:** ao abrir a tela Exercícios, loadCatalog → SELECT exercises (só na primeira vez por sessão)
6. **Sign out:** reset profile + workout + exercise stores → volta para auth

## Loaders (2026-12-21)

O `workoutStore` expõe `isPlansLoaded` e `isSessionsLoaded`, que ficam `true` quando a primeira carga termina (sucesso ou erro). Home, Planos de Treino e Estatísticas usam esses flags para mostrar o componente `Loader` em vez do estado vazio durante a carga inicial.
