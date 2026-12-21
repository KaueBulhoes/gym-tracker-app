# Tabela: workout_session_exercise_times

**Status:** Documentada em 2026-12-21. A migration [007](migrations/007_workout_session_exercise_times.sql) precisa ser rodada manualmente no Supabase SQL Editor.

## Descrição

Tempo de execução de cada exercício numa sessão de treino, medido pelo mini-cronômetro do accordion da [ActiveWorkoutScreen](../telas/active-workout.md). Serve de base para métricas futuras (tempo médio por exercício, densidade do treino).

Regras de medição (ver [sessão de treino](../funcionalidades/sessao-treino.md)):
- O cronômetro começa quando o accordion do exercício é aberto e para quando o exercício é concluído.
- Fechar o accordion sem concluir zera o cronômetro.
- Pausar o treino pausa o cronômetro do exercício. O descanso entre séries conta.
- Num par conjugado, o grupo conta como um exercício: os dois exercícios recebem o mesmo valor, cada um na sua linha.
- Um exercício concluído sem o accordion ter sido aberto não tem tempo e **não gera linha**.

## Colunas

| Coluna | Tipo | Nullable | Default | Descrição |
|--------|------|----------|---------|-----------|
| `id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `session_id` | `uuid` | NOT NULL | — | FK → `workout_sessions.id` ON DELETE CASCADE |
| `exercise_name` | `text` | NOT NULL | — | Nome do exercício (desnormalizado, mesmo padrão de [workout_session_weights](workout-session-weights.md)) |
| `duration_seconds` | `integer` | NOT NULL | — | Duração em segundos (`>= 0`) |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Criação |

## Índices

- PK: `id`
- INDEX: `session_id`
- INDEX: `exercise_name` (para queries de métricas por exercício)

## RLS

- Via JOIN: `session_id → workout_sessions.user_id = auth.uid()` (select, insert, update, delete)

## Relacionamentos

- `workout_sessions` ← (session_id) — sessão pai

## Mapeamento com o código

| Coluna DB | Campo TypeScript | Arquivo |
|-----------|-----------------|---------|
| `exercise_name` | `ExerciseDuration.exerciseName` | `src/types/workout.ts` |
| `duration_seconds` | `ExerciseDuration.durationSeconds` | `src/types/workout.ts` |
| (linha inteira) | `ExerciseTimeRow` | `src/types/database.ts` |

- Escrita: `workoutService.saveSession` insere as linhas depois dos pesos ([workout-service](../api/workout-service.md)).
- Leitura: `rowToSession` já converte `workout_session_exercise_times` em `WorkoutSession.exerciseDurations`, mas o `select` de `getSessions` ainda **não** faz o join (fica para quando houver a tela de métricas, e evita quebrar a listagem enquanto a migration não for rodada).

## Uso futuro

- Tela de estatísticas: tempo médio por exercício, evolução do tempo de execução.
