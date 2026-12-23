# Tabela: workout_session_weights

**Status:** Integrada (2026-04-13). Coluna `notes` (migration [009](migrations/009_workout_session_weights_notes.sql), já rodada) adicionada em 2026-12-23 e depreciada no mesmo dia em favor de `note` (migration [010](migrations/010_workout_session_weights_note.sql), precisa ser rodada manualmente no Supabase SQL Editor antes de usar a observação única).

## Descrição

Cargas utilizadas em cada exercício de uma sessão de treino. Permite rastrear evolução de carga ao longo do tempo. Desde 2026-12-23 guarda também uma observação livre por exercício (ex.: "próximo treino aumentar pra 25kg").

Uma linha existe para cada exercício cuja carga ou observação foi salva no modal de carga durante o treino, mesmo que a carga esteja vazia (`weights = {""}`). Assim, uma observação sem carga também é gravada.

## Colunas

| Coluna | Tipo | Nullable | Default | Descrição |
|--------|------|----------|---------|-----------|
| `id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `session_id` | `uuid` | NOT NULL | — | FK → `workout_sessions.id` ON DELETE CASCADE |
| `exercise_name` | `text` | NOT NULL | — | Nome do exercício (desnormalizado para queries de progressão) |
| `uniform` | `boolean` | NOT NULL | `true` | Mesmo peso em todas as séries? |
| `weights` | `text[]` | NOT NULL | — | Array de pesos em kg por série |
| `note` | `text` | NULL | `null` | Observação do exercício (texto único, até 300 caracteres, já com trim). `null` quando não há observação. Migration 010 (2026-12-23) |
| `notes` | `text[]` | NULL | `null` | **Depreciada (2026-12-23).** Observação por série da migration 009. O app atual não grava mais nela; continua existindo só porque a versão instalada no celular ainda grava. Será removida por uma migration futura |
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
| `note` | `ExerciseWeight.note?: string` (`null` → `undefined`) | `src/types/workout.ts`, `src/utils/caseMapper.ts` (`weightToRow` / `rowToSession`) |
| `notes` (depreciada) | — (só leitura de fallback em `rowToSession`) | `src/utils/caseMapper.ts` |

## Observação do exercício (2026-12-23)

- 2026-12-23 (manhã): observação por série em `notes text[]` (migration 009).
- 2026-12-23 (ajuste): o usuário pediu um texto único por exercício. Coluna `note text` (migration 010), com backfill de `notes` (observações não vazias unidas por quebra de linha).
- Escrita: `weightToRow` envia `note` só quando não está vazia (após trim). Sem observação, a chave é omitida e a coluna fica `null` (o insert continua funcionando antes de rodar a migration 010, desde que nenhuma observação tenha sido escrita). `notes` nunca é enviada.
- Leitura: `rowToSession` lê `note`; se for `null`, cai para as observações legadas de `notes` (não vazias, unidas por `\n`). Cobre sessões salvas entre a 009 e a 010 que não passaram pelo backfill (ex.: gravadas pela versão antiga depois da 010).
- O próximo treino do mesmo plano + dia vem com a observação pré-preenchida, como a carga. Ver [sessão de treino](../funcionalidades/sessao-treino.md).
- **Pendente:** quando nenhuma versão instalada gravar mais `notes`, criar migration para `drop column notes`.

## Uso futuro

- Gráficos de evolução de carga (Fase 2 do backlog)
- Sugestão automática de peso baseada na última sessão
