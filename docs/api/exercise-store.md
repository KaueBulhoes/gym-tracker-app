# Exercise Store

**Arquivo:** `src/stores/exerciseStore.ts`
**Data:** 2026-12-19

## Estado

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `catalog` | `CatalogExercise[]` | Catálogo global de exercícios |
| `isCatalogLoaded` | `boolean` | Se o catálogo já foi carregado nesta sessão |
| `isLoading` | `boolean` | Se há carregamento em andamento |
| `error` | `string \| null` | Mensagem de erro (PT-BR) da última tentativa |

## Actions

### `loadCatalog(force?: boolean): Promise<void>`
- **O que faz:** carrega o catálogo uma única vez por sessão. Com `force = true`, recarrega (usado no pull-to-refresh e no "Tentar novamente"). Ignora a chamada se já houver um carregamento em andamento
- **Service:** [exerciseService](exercise-service.md).listCatalog()
- **Usada em:** [Tela Exercícios](../telas/exercicios.md)

### `reset(): void`
- **O que faz:** limpa o estado
- **Usada em:** [authStore](auth-store.md) `.signOut()`

## Persistência

Só em memória. O dado mora no Supabase ([exercises](../banco/exercises.md)) e não tem cache local.
