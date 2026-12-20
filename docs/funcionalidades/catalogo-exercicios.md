# Catálogo de Exercícios

**Status:** Implementada (migrations 003–006 aplicadas no Supabase)
**Data:** 2026-12-19 (catálogo) · 2026-12-20 (instruções e modal de detalhe)

## O que faz

O app passa a ter uma base própria de exercícios (454 na primeira carga), com nome em PT-BR, grupo muscular, músculo alvo, músculos secundários, equipamento e tipo (composto/isolado). O usuário consulta a base em Home → menu do perfil → **Exercícios**, com uma seção por grupo muscular e filtro por chips.

Ao tocar em um exercício, abre um modal (mesmo padrão do modal de detalhe da ficha) com músculo alvo, músculos secundários e as instruções em PT-BR: **Preparação**, **Execução** e **Dicas**. Quando existe, o link "Referência: ExRx.net" abre a página original.

É o primeiro passo para o autocomplete de exercícios na criação de planos (próxima etapa).

## Composição

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Tela | `src/screens/Exercises/ExercisesScreen/` | [Lista agrupada por grupo muscular](../telas/exercicios.md) |
| Modal | `src/screens/Exercises/components/ExerciseDetailModal/` | Detalhe do exercício com instruções |
| Menu | `src/screens/Home/HomeScreen/HomeScreen.tsx` | Item "Exercícios" no menu do perfil |
| Service | `src/services/exerciseService.ts` | [listCatalog()](../api/exercise-service.md) |
| Store | `src/stores/exerciseStore.ts` | [Catálogo em memória + loading/error](../api/exercise-store.md) |
| Mapper | `src/utils/exerciseMapper.ts` | Row → `CatalogExercise`, com validação das taxonomias |
| Types | `src/types/exercise.ts` | `CatalogExercise`, `MuscleGroup`, `EquipmentCategory`, `ExerciseKind` |
| Constantes | `src/constants/muscleGroups.ts` | Ordem e labels PT-BR |
| Migration | `docs/banco/migrations/003_exercises.sql` | Tabela, índices e RLS |
| Seed | `docs/banco/migrations/004_seed_exercises.sql` | 454 upserts idempotentes, com `source_url` (gerado pelo scrapper) |
| Migration | `docs/banco/migrations/005_exercise_instructions.sql` | Colunas `preparation`, `execution`, `tips` + correção de 3 nomes |
| Seed | `docs/banco/migrations/006_seed_exercise_instructions.sql` | Instruções de 349 exercícios (gerado pelo scrapper) |

## Tabelas Supabase envolvidas

- [exercises](../banco/exercises.md): catálogo global, somente leitura

## Origem dos dados

O projeto `scrapper-gym-tracker` coletou os dados do ExRx. Eles foram traduzidos (`data/final/teste_excel.json`) e passaram por curadoria:

- Os nomes foram reescritos no jeito de academia (`data/mappings/exercise_names_ptbr.json`). Ex: "Barra Curvada Remada" → "Remada Curvada com Barra"
- 25 duplicados foram removidos (exercícios que apareciam em mais de uma seção)
- O script `scripts/build_exercise_catalog.py` gera `data/final/exercises_catalog.json` e o SQL de seed

### Instruções (2026-12-20)

- O texto de Preparação/Execução/Comentários foi extraído do `raw_text` do ExRx (`scripts/build_instruction_sources.py`) e casado com o catálogo por `scripts/match_catalog_raw.py` (com overrides manuais em `data/mappings/catalog_raw_overrides.json`)
- As instruções foram **reescritas** em PT-BR com redação própria, sem alterar o sentido técnico. Dois revisores compararam com o original e aplicaram 14 correções de fidelidade
- `scripts/build_instructions_seed.py` junta os lotes revisados e gera o seed `006`
- Ordem de execução: `005` → `004` (re-run) → `006`. A `005` precisa vir antes porque o upsert do `004` é por nome
- Nomes corrigidos: "Remada Sentada na Máquina (sem Apoio no Peito)" e a variação "Tronco Reto" (antes "Apoio no Peito"; "no chest pad" = sem apoio), e "Barra Fixa com Carga na Polia" (antes "Puxada Frontal na Polia"; é Cable Pull-up)

## Limitações conhecidas

- O grupo `glutes` está vazio: a fonte curada não tem seção de glúteos
- Os adutores foram mapeados para `quadriceps` provisoriamente
- 105 exercícios não têm instrução (81 de abdômen, 19 de costas, 3 de posterior, 2 de ombros): o raw não tem texto para eles. O modal mostra "Instruções ainda não disponíveis"
- `media_url` está vazio. Fontes de mídia com licença compatível (Everkinetic CC BY-SA, wger, CDC domínio público) foram pesquisadas, mas ainda não integradas
- Pendências de revisão: dica "também pode ser feito com pegada neutra" em 3 máquinas (derivada de referência cruzada) e pequenas variações de terminologia entre exercícios
