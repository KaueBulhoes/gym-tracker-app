# Exercise Service

**Arquivo:** `src/services/exerciseService.ts`
**Data:** 2026-12-19 (atualizado 2026-12-20)

## Funções

### `listCatalog(): Promise<CatalogExercise[]>`
- **O que faz:** busca todos os exercícios do catálogo global, ordenados por `name`. Converte cada linha com `rowToCatalogExercise` (`src/utils/exerciseMapper.ts`)
- **Tabelas:** [exercises](../banco/exercises.md) (SELECT)
- **Usada em:** [exerciseStore](exercise-store.md) `.loadCatalog()` → [Tela Exercícios](../telas/exercicios.md)

## Regras de negócio

- O catálogo é global e não filtra por usuário. A RLS libera `SELECT` para qualquer `authenticated`
- O app nunca escreve nessa tabela. A carga vem do seed `004_seed_exercises.sql`
- Erros do Supabase passam por `mapDatabaseError`
- Linhas com `muscle_group`, `equipment_category` ou `exercise_kind` fora das taxonomias conhecidas são ignoradas, com `console.warn`. Hoje isso não acontece, porque o banco tem CHECK constraints
- Os campos `preparation`, `execution` e `tips` (`text[]`) viram `string[]`; nulos ou ausentes viram `[]`. `source_url` vira `sourceUrl`
- O tipo é `CatalogExercise` (`src/types/exercise.ts`). É diferente de `Exercise` (`src/types/workout.ts`), que representa o exercício dentro de um plano
