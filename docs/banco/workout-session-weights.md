# Tabela: workout_session_weights

**Status:** Integrada (2026-04-13). Coluna `notes` documentada em 2026-12-23: a migration [009](migrations/009_workout_session_weights_notes.sql) precisa ser rodada manualmente no Supabase SQL Editor antes de usar a observação por série.

## Descrição

Cargas utilizadas em cada exercício de uma sessão de treino. Permite rastrear evolução de carga ao longo do tempo. Desde 2026-12-23 guarda também a observação por série (ex.: "próximo treino aumentar pra 25kg").

Uma linha existe para cada exercício cuja carga ou observação foi salva no modal de carga durante o treino, mesmo que a carga esteja vazia (`weights = {""}`). Assim, uma observação sem carga também é gravada.

## Colunas

| Coluna | Tipo | Nullable | Default | Descrição |
|--------|------|----------|---------|-----------|
| `id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `session_id` | `uuid` | NOT NULL | — | FK → `workout_sessions.id` ON DELETE CASCADE |
| `exercise_name` | `text` | NOT NULL | — | Nome do exercício (desnormalizado para queries de progressão) |
| `uniform` | `boolean` | NOT NULL | `true` | Mesmo peso em todas as séries? |
| `weights` | `text[]` | NOT NULL | — | Array de pesos em kg por série |
| `notes` | `text[]` | NULL | `null` | Observação por série (índice = série, `''` = sem observação, até 120 caracteres cada). `null` quando o exercício não tem nenhuma observação. Migration 009 (2026-12-23) |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Criação |

## Índices

- PK: `id`
- INDEX: `session_id`
- INDEX: `exercise_name` (para queries de progressão)

## RLS

- Via JOIN: `session_id → workout_sessions.user_id = auth.uid()`

## Relacionamentos

- `workout_sessions` ← (session_id) — sessão pai

## Mapeamento com o código

| Coluna DB | Campo TypeScript | Arquivo |
|-----------|-----------------|---------|
| `exercise_name` | `ExerciseWeight.exerciseId` (atualmente usa id, mas será nome) | `src/types/workout.ts` |
| `uniform` | `ExerciseWeight.uniform` | `src/types/workout.ts` |
| `weights` | `ExerciseWeight.weights` | `src/types/workout.ts` |
| `notes` | `ExerciseWeight.notes?: string[]` (`null` → `undefined`) | `src/types/workout.ts`, `src/utils/caseMapper.ts` (`weightToRow` / `rowToSession`) |

## Observação por série (2026-12-23)

- Escrita: `weightToRow` envia `notes` só quando há pelo menos uma observação preenchida. Sem observação, a chave é omitida e a coluna fica `null` (o insert continua funcionando mesmo antes de rodar a migration, desde que nenhuma observação tenha sido escrita).
- Leitura: `rowToSession` lê `notes ?? undefined`. Sessões antigas (sem a coluna ou com `null`) carregam sem observações.
- O próximo treino do mesmo plano + dia vem com a observação pré-preenchida, como a carga. Ver [sessão de treino](../funcionalidades/sessao-treino.md).

## Uso futuro

- Gráficos de evolução de carga (Fase 2 do backlog)
- Sugestão automática de peso baseada na última sessão
