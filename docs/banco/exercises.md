# Tabela: exercises

**Status:** Integrada (`003_exercises.sql` + `004_seed_exercises.sql`, 2026-12-19). Instruções: `005_exercise_instructions.sql` + `006_seed_exercise_instructions.sql` (2026-12-20)

## Descrição

Catálogo global de exercícios padrão. É o mesmo para todos os usuários e o app só lê. Os dados vêm do projeto `scrapper-gym-tracker`: ExRx coletado, traduzido e curado em PT-BR (454 exercícios na primeira carga).

Não confundir com [workout_plan_exercises](workout-plan-exercises.md), que guarda o exercício configurado dentro de um plano do usuário (nome livre, séries, reps). Por enquanto as duas tabelas não têm FK entre si. O vínculo vai entrar com o autocomplete na criação de planos.

## Colunas

| Coluna               | Tipo          | Nullable | Default             | Descrição                                                         |
| -------------------- | ------------- | -------- | ------------------- | ----------------------------------------------------------------- |
| `id`                 | `uuid`        | NOT NULL | `gen_random_uuid()` | PK                                                                |
| `name`               | `text`        | NOT NULL | —                   | Nome PT-BR com variação (ex: "Remada Curvada com Barra"). UNIQUE  |
| `muscle_group`       | `text`        | NOT NULL | —                   | Grupo muscular canônico (CHECK, ver abaixo)                       |
| `target_muscle`      | `text`        | NOT NULL | —                   | Músculo alvo em PT-BR (ex: "Deltoide Anterior")                   |
| `secondary_muscles`  | `text[]`      | NOT NULL | `'{}'`              | Músculos secundários em PT-BR                                     |
| `equipment`          | `text`        | NOT NULL | —                   | Equipamento específico (ex: "Barra", "Polia", "Smith")            |
| `equipment_category` | `text`        | NOT NULL | —                   | `machine` \| `free_weight` \| `bodyweight` \| `functional`        |
| `exercise_kind`      | `text`        | NOT NULL | —                   | `compound` \| `isolation`                                         |
| `source_name`        | `text`        | NOT NULL | `'exrx'`            | Origem do dado                                                    |
| `source_url`         | `text`        | NULL     | —                   | URL da página de origem (vazia na primeira carga)                 |
| `media_url`          | `text`        | NULL     | —                   | Vídeo/GIF do exercício (futuro)                                   |
| `preparation`        | `text[]`      | NOT NULL | `'{}'`              | Passos de preparação (PT-BR, um passo por item)                   |
| `execution`          | `text[]`      | NOT NULL | `'{}'`              | Passos de execução (PT-BR, um passo por item)                     |
| `tips`               | `text[]`      | NOT NULL | `'{}'`              | Dicas e observações técnicas (PT-BR)                              |
| `created_at`         | `timestamptz` | NOT NULL | `now()`             | Criação                                                           |

### Valores de `muscle_group`

| Valor        | Label no app         |
| ------------ | -------------------- |
| `chest`      | Peito                |
| `back`       | Costas               |
| `shoulders`  | Ombros               |
| `biceps`     | Bíceps               |
| `triceps`    | Tríceps              |
| `quadriceps` | Pernas (Quadríceps)  |
| `hamstrings` | Pernas (Posterior)   |
| `glutes`     | Glúteos              |
| `calves`     | Panturrilha          |
| `core`       | Abdômen              |

Labels definidos em `src/constants/muscleGroups.ts`.

### Instruções (`preparation`, `execution`, `tips`)

Texto próprio em PT-BR, escrito a partir das instruções do ExRx sem mudar o sentido técnico (sem acrescentar nem remover orientação). Não é cópia nem tradução literal. Referências de navegação do ExRx ("See...", "Also see...") foram descartadas.

- Cobertura: 349 de 454 exercícios. Ficaram sem instruções os exercícios de abdômen e parte dos de lombar, que não existem no raw do ExRx. Nesses casos os arrays ficam vazios e o app não mostra a seção
- Origem: `scrapper-gym-tracker/data/instructions/` (`sources_en.json` → lotes reescritos → `instructions_ptbr.json`)
- `source_url` passou a ser preenchido pelo cruzamento catálogo ↔ raw (`data/mappings/catalog_raw_match.json` + `catalog_raw_overrides.json`)

## Índices

- PK: `id`
- UNIQUE: `name` (usado como chave de upsert no seed)
- INDEX: `muscle_group`

## RLS

- `SELECT`: qualquer usuário `authenticated` (`using (true)`)
- `INSERT` / `UPDATE` / `DELETE`: sem política. Só pelo SQL Editor (service role).

Esta é a única tabela sem `user_id`, porque o conteúdo é global.

## Relacionamentos

Nenhum por enquanto.

## Carga de dados (seed)

1. No `scrapper-gym-tracker`, os nomes curados ficam em `data/mappings/exercise_names_ptbr.json`.
2. Gerar o seed:
   ```bash
   python scripts/build_exercise_catalog.py ../gym-tracker/docs/banco/migrations/004_seed_exercises.sql
   ```
3. Rodar `004_seed_exercises.sql` no SQL Editor. É idempotente (`on conflict (name) do update`).

Mapeamento de seções do ExRx para grupos (decisões da primeira carga):

- Trapézio superior e eretor da espinha → `back`
- Manguito rotador e supraespinal → `shoulders`
- Braquial → `biceps`
- Adutores do quadril → `quadriceps` (provisório, não há grupo próprio)
- `glutes` fica vazio: a fonte curada não tem seção de glúteos

## Mapeamento com o código

| Coluna DB            | Campo TypeScript                       | Arquivo                 |
| -------------------- | -------------------------------------- | ----------------------- |
| `id`                 | `CatalogExercise.id`                   | `src/types/exercise.ts` |
| `name`               | `CatalogExercise.name`                 | `src/types/exercise.ts` |
| `muscle_group`       | `CatalogExercise.muscleGroup`          | `src/types/exercise.ts` |
| `target_muscle`      | `CatalogExercise.targetMuscle`         | `src/types/exercise.ts` |
| `secondary_muscles`  | `CatalogExercise.secondaryMuscles`     | `src/types/exercise.ts` |
| `equipment`          | `CatalogExercise.equipment`            | `src/types/exercise.ts` |
| `equipment_category` | `CatalogExercise.equipmentCategory`    | `src/types/exercise.ts` |
| `exercise_kind`      | `CatalogExercise.exerciseKind`         | `src/types/exercise.ts` |
| `media_url`          | `CatalogExercise.mediaUrl`             | `src/types/exercise.ts` |
| `preparation`        | `CatalogExercise.preparation`          | `src/types/exercise.ts` |
| `execution`          | `CatalogExercise.execution`            | `src/types/exercise.ts` |
| `tips`               | `CatalogExercise.tips`                 | `src/types/exercise.ts` |

Row type: `CatalogExerciseRow` (`src/types/database.ts`). Mapper: `rowToCatalogExercise` (`src/utils/exerciseMapper.ts`).

## Usado por

- Service: `exerciseService.listCatalog()` (`src/services/exerciseService.ts`)
- Store: `useExerciseStore` (`src/stores/exerciseStore.ts`)
- Tela: `ExercisesScreen` (menu do perfil → Exercícios)
