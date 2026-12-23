# Orquestração — Feedback do teste na academia (2026-12-23)

Coordena três agentes a partir do teste real do app feito em 2026-12-23.

- [Plano de Fix](2026-12-23-fix-bugs-academia.md): 4 bugs (B1–B4)
- [Plano de Features](2026-12-23-features-academia.md): 4 features (F1–F4), divididas nos lotes A e B
- Revisor: checklist no fim deste documento

Todas as branches saem de `development` e voltam para `development`. A `main` só recebe quando tudo estiver testado no aparelho.

## Glossário (para não confundir os agentes)

No relato do teste, "série" e "exercício" foram usados nos dois sentidos. Nos planos, vale:

| Termo no plano | O que é na tela | No código |
|----------------|-----------------|-----------|
| **Exercício** | O card/accordion inteiro (ex.: "Supino reto", ou o par conjugado "Supino + Crucifixo") | `ExerciseGroup` em `ActiveWorkoutScreen.tsx` |
| **Série** | Uma linha dentro do accordion ("Série 2 x 10 • 60s") | `SetRow`, `completedSets[exerciseId][]` |
| **Exercício ativo** | O exercício cujo play foi apertado (F3) | campo novo `activeGroupId` |

## Decisões já tomadas (2026-12-23)

| Tema | Decisão |
|------|---------|
| Observação da série | Fica salva no Supabase junto com a carga **e** volta preenchida no próximo treino do mesmo dia, como a carga |
| Play em outro exercício com um já ativo | Abre um modal de confirmação. Ao confirmar, o anterior **para** (o cronômetro pausa e as séries feitas continuam marcadas) e o novo vira o ativo. Na prática, dois ao mesmo tempo só acontecem em conjugados, que já são um exercício só |
| Calendário de check-ins | Expande **abaixo** da linha de métricas, com largura total e animação de accordion |
| Execução | Duas fases (abaixo) |

## Fases

```
Fase 1 (paralelo, worktrees separadas)
 ├─ Agente FIX       → branch fix/bugs-academia-2       (B1, B2, B3, B4)
 └─ Agente FEATURE A → branch feat/melhorias-academia-2a (F1, F2)
        │
        ▼
 Revisor → aprova ou devolve com pendências → merge em `development`: FIX primeiro, depois FEATURE A
        │
        ▼
Fase 2
 └─ Agente FEATURE B → branch feat/melhorias-academia-2b (F3, F4), criada a partir de `development` após a Fase 1
        │
        ▼
 Revisor → aprova ou devolve com pendências → merge em `development`
```

Por que duas fases: o B3 (desmarcar série de exercício concluído) e a F3 (play no lugar do checkbox) mexem no mesmo trecho: checkbox do exercício, `toggleGroup`, `toggleGroupSet` e regras do cronômetro. Você pediu que o B3 esteja resolvido **antes** da feature nova. Assim, a F3 já parte do comportamento corrigido.

## Divisão de arquivos na Fase 1 (para evitar conflito)

| Região / arquivo | Dono na Fase 1 |
|------------------|----------------|
| `WeightModal.tsx`: estrutura externa (`Modal`, overlay, `KeyboardAvoidingView`, `ScrollView` do card) e `WeightModal.styles.ts` | FIX (B1) |
| `WeightModal.tsx`: **uma linha** inserindo `<SetNotesFields ... />` entre os inputs de carga e os botões; estado das observações | FEATURE A (F2) |
| `utils/weightInputs.ts`, `types/workout.ts` (`ExerciseWeight.notes`) | FEATURE A |
| `WorkoutFeedbackScreen`, `WorkoutDayScreen`, telas de formulário, modal de renovação da ficha na Home | FIX (B1) |
| `HomeScreen`: linha de métricas (`MetricsRow` / `MetricCard`) e o calendário novo | FEATURE A (F1) |
| `ActiveWorkoutScreen`: `toggleGroupSet`, `ConfirmModal` de desmarcar e o hook de cronômetro (`useExerciseTimer`) | FIX (B3) |
| `ActiveWorkoutScreen`: `buildInitialWeights` (pré-preencher a observação) e o corpo do accordion (ícone ⓘ e bloco de observações) | FEATURE A (F2) |
| `useRestTimer`, `services/notification*`, `AndroidManifest.xml` | FIX (B2) |
| `services/workoutService.saveSession`, `workoutStore.finishWorkout` | FIX (B4) |
| `utils/caseMapper.ts` (`weightToRow` / `rowToSession`, campo `notes`) | FEATURE A |

**Atenção, risco de conflito:** o B4 reescreve o `saveSession` e a F2 precisa que o campo `notes` chegue ao banco. A F2 mexe **apenas** no `caseMapper.ts` (`weightToRow`). Nada de editar o `saveSession`. Como o insert usa o retorno do mapper, os dois não se tocam.

Regras para os dois agentes:
- Não fazer refatorações amplas no `ActiveWorkoutScreen.tsx` (694 linhas) nem no `HomeScreen.tsx` (662 linhas) fora da sua região. O split grande do `ActiveWorkoutScreen` fica para a Fase 2 (F3).
- Código novo vai para componente ou hook novo, sem engordar as telas.

## Ações manuais suas

- **Migration `009_workout_session_weights_notes.sql` (F2):** rodar no Supabase SQL Editor **antes** de testar o lote A no celular. Sem ela, salvar o treino falha.
- **Informações para o B2 (vibração):** modelo do celular, versão do Android e se o celular estava no silencioso ou no "Não perturbe" (detalhes no plano de fix).

## Limitações de verificação

Os agentes não têm um celular. Estes critérios só podem ser validados por você num aparelho real:
- Teclado nos modais e nas telas (B1).
- Vibração com a tela bloqueada (B2).
- Tempo de salvamento em 4G (B4).
- Toque longo no calendário e animações (F1).

O revisor valida o código, os testes unitários, `tsc`, `lint` e `test`. No fim de cada fase, ele entrega um **roteiro de teste manual**.

## Checklist do Revisor

O revisor roda **depois** que cada agente termina, numa worktree da branch entregue. Ele não corrige código: aprova ou devolve com pendências.

Para cada branch:

1. **Critérios de aceite:** conferir item por item contra o plano. Marcar ✅ / ❌ / ⚠️ (não verificável sem aparelho).
2. **Checagens automáticas:** `npx tsc --noEmit`, `npm run lint` e `npm test` sem erros novos. Comparar com `development` para separar erros antigos de novos.
3. **Convenções do CLAUDE.md:**
   - Styled-components em arquivo `.styles.ts`, sem `StyleSheet.create` e sem style inline **novo** (o `style={{ flex: 1 }}` do `WorkoutDayScreen` deve sumir no B1).
   - Componente novo em pasta própria com `index.ts`.
   - `accessibilityLabel` em todo elemento interativo novo, inclusive em cada dia do calendário e no play.
   - Strings de UI em PT-BR e código em inglês.
   - Sem `any`.
   - Erros do Supabase via `mapDatabaseError`.
   - Nenhum arquivo novo com mais de 200 linhas.
4. **Persistência:** nenhum dado do usuário é descartado em silêncio. Um `ActiveWorkout` salvo no formato antigo (sem `notes`, sem `activeGroupId`) carrega sem erro. Uma sessão antiga sem `notes` aparece normalmente.
5. **Dependências:** nenhuma lib nova. Se algum agente achar que precisa de uma (ex.: calendário pronto), ele deve **parar e perguntar**, não instalar.
6. **Docs:** `docs/telas/`, `docs/api/`, `docs/banco/` (antes do código, na F2), `docs/funcionalidades/` (inclusive `persistencia-local.md` e `persistencia-supabase.md`) atualizados com datas absolutas.
7. **Escopo:** nada fora do plano.
8. **Saída:** um relatório com aprovado / reprovado, as pendências com `arquivo:linha` e o roteiro de teste manual no celular.
