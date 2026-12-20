# Tela: Exercícios

**Arquivo:** `src/screens/Exercises/ExercisesScreen/ExercisesScreen.tsx`
**Data:** 2026-12-19

## O que o usuário faz

Navega pelo catálogo de exercícios do app (454 na primeira carga), agrupado por grupo muscular (Peito, Costas, Ombros, Bíceps, Tríceps, Pernas (Quadríceps), Pernas (Posterior), Panturrilha, Abdômen).

- Chips no topo filtram um grupo, ou mostram "Todos"
- Cada seção mostra o nome do grupo e a quantidade de exercícios. O cabeçalho da seção fica fixo durante a rolagem
- Cada exercício mostra o nome, o músculo alvo, o equipamento e um selo "Composto" ou "Isolado"
- Puxar para baixo recarrega o catálogo
- Tem estado de carregamento, de erro (com o botão "Tentar novamente") e de vazio
- **Tocar num exercício abre um modal** com os detalhes, sem trocar de página (2026-12-20). Segue o padrão do modal de detalhe da ficha (card centralizado sobre overlay):
  - Título e subtítulo: grupo muscular · equipamento · categoria · composto/isolado
  - Músculo alvo e músculos secundários
  - **Preparação** e **Execução** em passos numerados, mais **Dicas** em tópicos
  - Quando não há instruções (abdômen e parte da lombar), mostra "Instruções ainda não disponíveis"
  - Link "Referência: ExRx.net" para a página de origem, quando houver `source_url`
  - Fecha tocando fora do card ou com o botão voltar do Android

A tela é só de consulta. O autocomplete na criação de planos vem depois.

## Dados e integrações

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| [useExerciseStore](../api/exercise-store.md) | Store | `catalog`, `isLoading`, `error`, `loadCatalog(force?)` |
| [exerciseService.listCatalog()](../api/exercise-service.md) | Service | Busca o catálogo inteiro ordenado por nome |
| [exercises](../banco/exercises.md) | Tabela | Catálogo global, somente leitura |
| `MUSCLE_GROUP_LABELS` / `MUSCLE_GROUP_ORDER` | Constante | Ordem e labels PT-BR dos grupos (`src/constants/muscleGroups.ts`) |
| `EXERCISE_KIND_LABELS` | Constante | Labels "Composto" / "Isolado" |

## Componentes usados

- `ChipSelect`: filtro por grupo muscular, dentro de um ScrollView horizontal
- `Button`: "Tentar novamente" no estado de erro
- `SectionList` (React Native): lista com uma seção por grupo
- `ExerciseDetailModal` (`src/screens/Exercises/components/ExerciseDetailModal/`): modal de detalhe e instruções

## Navegação

- **Vem de:** [Home](home.md), pelo menu do perfil → "Exercícios"
- **Vai para:** volta para a Home (botão voltar)
- **Deep link:** `gymtracker://exercises`
