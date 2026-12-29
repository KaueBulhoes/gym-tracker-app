# Case Mapper

**Arquivo:** `src/utils/caseMapper.ts`
**Data:** 2026-04-13

## O que faz

Converte dados entre o formato do app (camelCase, TypeScript) e o formato do banco (snake_case, Supabase). Usa funções explícitas por domínio em vez de converter genericamente.

## Funções

### Profile
- `profileToRow(data, userId)` — converte `ProfileData` → row para INSERT
- `profileUpdateToRow(data)` — converte `Partial<ProfileData>` → row parcial para UPDATE
- `rowToProfile(row)` — converte row do banco → `UserProfile`

### Workout Plan (leitura)
- `rowToPlan(row)` — converte plan row com nested days/exercises/schemes → `WorkoutPlan`

### Workout Plan (escrita)
- `dayToRow(day, planId, sortOrder)` — converte `WorkoutDay` → day row
- `exerciseToRow(exercise, dayId, sortOrder)` — converte `Exercise` → exercise row
- `repSchemeToRow(scheme, exerciseId, sortOrder)` — converte `RepScheme` → scheme row

### Session
- `sessionToRow(session, userId)` — converte `WorkoutSession` → session row
- `weightToRow(weight, sessionId)` — converte `ExerciseWeight` → weight row. Desde 2026-12-23 envia `note` (observação do exercício, com trim) só quando não está vazia; senão omite a chave e a coluna fica `null` (migration 010). A coluna depreciada `notes` nunca é enviada
- Desde 2026-12-29 `weightToRow` envia `set_reps` e `rests` só quando o `ExerciseWeight` tem `setReps` / `rests` (migration 011); `rowToSession` lê de volta (`null` → campo omitido)
- `rowToSession` lê `workout_session_weights.note`; se for `null`, usa `legacyNotesToNote(notes)` (observações por série não vazias, unidas por `\n`), para sessões salvas entre as migrations 009 e 010 (2026-12-23)
- `feedbackToRow(feedback, sessionId)` — converte `WorkoutFeedback` → feedback row (intensity, difficult_exercises, comment)
- `rowToSession(row)` — converte session row com nested weights e feedback → `WorkoutSession`. Hidrata `session.feedback` a partir de `workout_session_feedback[0]` (ou `null` se ausente)

## Conversão de datas

- `brDateToIso(date)` — `DD/MM/YYYY` → `YYYY-MM-DD` (escrita no banco)
- `isoDateToBr(date)` — `YYYY-MM-DD` → `DD/MM/YYYY` (leitura do banco)

## Tipos de row

Definidos em `src/types/database.ts`: `ProfileRow`, `PlanRow`, `DayRow`, `ExerciseRow`, `RepSchemeRow`, `SessionRow`, `WeightRow`, `FeedbackRow`.
