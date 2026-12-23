# Plano de Features — Melhorias do teste na academia (2026-12-23)

**Orquestração, glossário e divisão de arquivos:** [2026-12-23-orquestracao.md](2026-12-23-orquestracao.md)

| Lote | Agente | Branch | Fase | Features |
|------|--------|--------|------|----------|
| A | FEATURE A | `feat/melhorias-academia-2a` | 1 (em paralelo com o FIX) | F1, F2 |
| B | FEATURE B | `feat/melhorias-academia-2b` | 2 (após o merge da Fase 1, que inclui o B3) | F3, F4 |

---

# Lote A

## F1 — Calendário mensal de check-ins

**Objetivo:** o usuário acompanha a consistência no mês, no estilo dos apps de check-in de academia.

**Onde:** no card "Treinos no mês" da Home ([HomeScreen.tsx:333](../../src/screens/Home/HomeScreen/HomeScreen.tsx#L333), `MetricsRow` / `MetricCard`). O card é uma das 3 métricas configuráveis (`useHomeStats`). Se o usuário não escolheu "Treinos no mês", o calendário não aparece, e tudo bem.

**Regras:**
1. O card "Treinos no mês" ganha um indicador de expansível: ícone `chevron-down` / `chevron-up` ao lado do valor, ou o texto "exibir". O card inteiro é tocável. `accessibilityLabel="Exibir calendário de treinos do mês"` e `accessibilityState={{ expanded }}`.
2. Ao tocar, o calendário **expande abaixo da linha de métricas**, com largura total e animação de accordion (`LayoutAnimation`, como no resto da Home). Tocar de novo recolhe.
3. O calendário mostra o **mês atual**:
   - cabeçalho com "Dezembro 2026" e os dias da semana (D S T Q Q S S);
   - os dias com treino ficam marcados (círculo preenchido com a cor primária);
   - o dia de hoje tem destaque discreto (contorno);
   - os dias futuros ficam esmaecidos.
   - Navegar entre meses (setas ‹ ›) é **opcional**: se fizer, não pode passar do mês atual, e o número do card continua sendo o do mês atual.
4. Um dia "treinado" é qualquer dia com pelo menos uma `WorkoutSession` com `finishedAt` naquele dia, no **fuso local**. Usar a mesma regra do contador `monthlyTotal` (linha 123) para os dois baterem. Se a regra atual estiver em UTC (`toISOString`), alinhar as duas para o fuso local e anotar no relatório.
5. **Toque longo (ou toque) num dia treinado:** mostra o nome do treino ("Pull", "Push", "Treino A"…), num tooltip ou balão acima do dia que some ao soltar ou depois de cerca de 2s. Se houver mais de um treino no dia, mostrar os nomes separados por " · ". Dia sem treino não faz nada.
6. Fonte dos dados: `useWorkoutStore(s => s.sessions)`, já carregado na Home. **Não** fazer query nova.

**Abordagem:**
- Lógica pura em `src/utils/checkInCalendar.ts`: `buildMonthGrid(year, month)` (semanas × 7, com `null` nos dias de fora do mês) e `groupSessionsByDay(sessions, year, month)` → `Record<number, string[]>` com os nomes. Testes unitários, inclusive virada de mês, fuso e mês começando no domingo e no sábado.
- Componente `src/screens/Home/components/CheckInCalendar/` (`.tsx` + `.styles.ts` + `index.ts`). Se o tooltip crescer, fica num componente próprio. Na `HomeScreen`, só o toggle e a linha que renderiza o componente.
- **Sem lib de calendário.** Se achar indispensável, parar e perguntar.

**Aceite:**
- [ ] O card "Treinos no mês" mostra o indicador de expansível e expande/recolhe o calendário abaixo da linha de métricas.
- [ ] Os dias com treino aparecem marcados. O total de dias marcados bate com o contador quando há no máximo 1 treino por dia.
- [ ] Tocar ou segurar num dia treinado mostra "Push" (ou "Push · Pull" se houver dois).
- [ ] Um treino finalizado agora aparece marcado no dia de hoje assim que volta para a Home.
- [ ] Cada dia tem `accessibilityLabel` (ex.: "23 de dezembro, treino Push" / "22 de dezembro, sem treino").
- [ ] Funciona no tema claro e no escuro.
- [ ] Testes de `checkInCalendar.ts`.

## F2 — Observação por série

> **Ajuste de 2026-12-23:** o usuário pediu um texto único por exercício em vez de um campo por série. Implementado em `fix/observacao-unica` (`ExerciseWeight.note`, coluna `note text`, migration 010). O texto abaixo descreve a primeira versão.

**Objetivo:** anotar algo pontual sobre uma série (ex.: "próximo treino aumentar pra 25kg") e ver isso no próximo treino.

**Regras:**
1. A observação é **por série, por exercício**. Num conjugado, cada exercício tem as suas, como a carga.
2. Ela é editada no **modal de carga** (`WeightModal`), junto com a carga.
   - Abaixo dos inputs de carga, uma seção "Observações" com um campo por série ("Série 1", "Série 2"…), de texto livre, opcional, até 120 caracteres.
   - Num conjugado, segue a aba do exercício selecionado.
   - Os campos aparecem com "Cargas diferentes por série" ligado **ou desligado**: a observação é sempre por série.
   - "Cancelar", X ou toque fora descartam as edições, como a carga. "Salvar" grava as duas.
3. Na tela de treino, com o **accordion aberto**:
   - a linha da série com observação mostra o ícone ⓘ (`information-outline`) ao lado da carga;
   - no **fim do accordion**, um bloco lista as observações: "ⓘ Série 2: próximo treino aumentar pra 25kg". Num conjugado, prefixar com o nome do exercício.
   - Com o accordion fechado, nada aparece.
4. **Persistência:**
   - Durante o treino: `ExerciseWeight.notes?: string[]` (um por série, `''` = sem observação), salvo no AsyncStorage junto com o `ActiveWorkout`. Formato antigo sem `notes` = sem observações.
   - Ao finalizar: vai para o Supabase. Coluna nova `notes text[]` (nullable) em `workout_session_weights`. Gravar `null` quando todas as observações estiverem vazias.
   - **No próximo treino do mesmo dia:** a observação vem **pré-preenchida**, como a carga já vem (`buildInitialWeights` em [ActiveWorkoutScreen.tsx:193](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L193)). O usuário apaga ou edita no modal.
   - ⚠️ Hoje só existe linha em `workout_session_weights` quando há carga. Se o usuário escrever uma observação sem carga, a observação **não pode ser perdida**: garantir que a linha seja enviada. Conferir `toExerciseWeights` e a montagem da sessão em `WorkoutFeedbackScreen`.

**Banco (documentar em `docs/banco/` ANTES de implementar):**
- Atualizar `docs/banco/workout-session-weights.md` com a coluna `notes text[] null`.
- Migration `docs/banco/migrations/009_workout_session_weights_notes.sql`: `alter table ... add column if not exists notes text[];`. O RLS existente cobre a coluna nova. **O usuário roda a migration manualmente:** avisar no relatório final.
- `utils/caseMapper.ts`: `weightToRow` envia `notes` e `rowToSession` lê `notes ?? undefined`. **Não** mexer no `workoutService.saveSession`: ele é do FIX (B4).

**Abordagem:**
- `utils/weightInputs.ts`: estender `WeightInputsState` com `notes: Record<exerciseId, string[]>`, além de `buildWeightInputs` / `toExerciseWeights`. Testes.
- Componente `src/screens/Workout/components/SetNotesFields/` (campos de observação), inserido no `WeightModal` com **uma linha**. A estrutura externa do modal (teclado e scroll) é do FIX (B1).
- Componente `src/screens/Workout/components/SetNotesList/` (bloco no fim do accordion).
- Atualizar a action `setActiveExerciseWeight` no store para aceitar `notes` (ou criar uma action nova). Toda edição salva no store e no AsyncStorage.

**Aceite:**
- [ ] No modal de carga, escrevo "aumentar pra 25" na série 2 e salvo: o accordion aberto mostra ⓘ na série 2 e o bloco no fim.
- [ ] Com o accordion fechado, nada aparece.
- [ ] Edito e toco em "Cancelar": a observação anterior continua.
- [ ] Fecho e reabro o app no meio do treino: a observação continua.
- [ ] Finalizo o treino: a linha em `workout_session_weights` tem `notes = {"", "aumentar pra 25", ""}`.
- [ ] No próximo treino do mesmo dia, a observação já vem preenchida.
- [ ] Observação sem carga também é salva.
- [ ] Sessões antigas (sem `notes`) carregam normalmente.
- [ ] Docs do banco escritos **antes** do código. Migration 009 criada.

---

# Lote B (Fase 2, parte de `development` já com o B3 corrigido)

## F3 — Botão de play no exercício (substitui o checkbox)

**Objetivo:** o accordion vira só consulta. Começar um exercício é uma ação explícita.

**Regras:**
1. O checkbox do exercício (`Checkbox` em [ActiveWorkoutScreen.tsx:549](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L549)) é **substituído** por um botão de play (`play-circle-outline`).
   - Exercício **ativo**: o ícone muda (ex.: `play-circle` preenchido ou um indicador "em andamento") e o card tem destaque.
   - Exercício **concluído**: no lugar do play, um ícone ✓ não interativo. O estado concluído continua vindo das séries.
2. **Abrir ou fechar o accordion não mexe mais no cronômetro.** O usuário consulta qualquer accordion quando quiser.
   - Sai a regra "abrir inicia o timer / fechar sem série zera" (`handleExpandedChange`).
   - O cronômetro só começa no play.
3. **Play** num exercício (sem nenhum ativo):
   - ele vira o **exercício ativo** (`activeGroupId`);
   - o cronômetro dele começa (ou continua, se já tinha tempo acumulado);
   - o accordion dele abre. Não é bloqueante: o usuário pode fechar e abrir outros.
4. **Play em outro exercício com um já ativo:** abre um modal de confirmação: "Você está fazendo **{A}**. Parar e começar **{B}**?" [Começar {B}] / [Cancelar].
   - Ao confirmar, o cronômetro de A **pausa** com o tempo acumulado e as séries feitas continuam marcadas (nada é perdido). B vira o ativo.
   - Se o usuário der play em A de novo depois, o cronômetro continua de onde parou, com a mesma confirmação.
   - Na prática, dois ao mesmo tempo só acontecem em conjugados, que já são um exercício só.
5. Marcar séries continua igual, inclusive o descanso automático e a confirmação do B3. Marcar séries de um exercício **não ativo** é permitido.
6. Quando a última série do exercício ativo é marcada, ele **conclui**: grava o tempo, sai de ativo e os botões de baixo voltam ao modo "dia" (F4).
7. A pausa global continua pausando o cronômetro do exercício ativo, como hoje.
8. **Persistência:** `activeGroupId: string | null` no `ActiveWorkout` (AsyncStorage). Formato antigo sem o campo = nenhum ativo. Ao reabrir a tela ou o app, o accordion do ativo abre, substituindo a heurística atual do `expandedGroup` inicial (linhas 247–256).
9. Os timers de exercícios não ativos ficam **pausados**, nunca rodando em segundo plano. Isso muda a regra de 2026-12-21 ("vários podem rodar ao mesmo tempo"). Ajustar `useExerciseTimer` e testes.
10. `accessibilityLabel`: "Iniciar {nome}" / "{nome} em andamento" / "{nome} concluído".

**Abordagem:**
- **Split obrigatório antes:** o `ActiveWorkoutScreen.tsx` tem 694 linhas. Extrair:
  - `ExerciseAccordionItem` (`src/screens/Workout/components/`);
  - os helpers puros de grupo (`buildGroups`, `buildSetList`… → `src/utils/exerciseGroups.ts`, com testes);
  - um hook `useActiveExercise`.
  Fazer o split num commit separado, sem mudança de comportamento, antes da feature.
- Regras de timer (start, switch, pause do anterior) em funções puras em `utils/exerciseTimer.ts`, com testes.

**Aceite:**
- [ ] Abrir e fechar accordions não inicia nem zera nenhum cronômetro.
- [ ] Play em A: o accordion abre, o cronômetro conta e o card fica destacado como ativo.
- [ ] Play em B com A ativo: abre o modal. [Cancelar] não muda nada. [Começar B]: A pausa (o tempo fica no badge, sem contar), B começa.
- [ ] Play em A de novo (com confirmação): continua do tempo que tinha.
- [ ] Marcar a última série do ativo: conclui, grava o tempo e mostra ✓ no lugar do play.
- [ ] Matar e reabrir o app com A ativo: A continua ativo, com o accordion aberto e o tempo certo.
- [ ] O B3 continua funcionando (desmarcar série de exercício concluído pede confirmação e reabre o timer).
- [ ] `ActiveWorkoutScreen.tsx` abaixo de cerca de 300 linhas depois do split. Nenhum arquivo novo acima de 200.

## F4 — Botões de baixo controlam o que estiver ativo

**Regras:**

| Botão | Sem exercício ativo | Com exercício ativo |
|-------|---------------------|---------------------|
| **Pause** | Pausa tudo (global) | Pausa tudo (global). **Não muda** |
| **Finalizar** | Finaliza o dia, vai para a avaliação (como hoje) | **Finaliza o exercício ativo**: marca todas as séries que faltam, grava o tempo e tira de ativo |
| **Zerar** | Zera o dia inteiro (como hoje) | **Zera o exercício ativo**: desmarca as séries dele, descarta o tempo e tira de ativo. O resto do treino fica intacto |

1. **Os dois (Finalizar e Zerar) sempre pedem confirmação** num `ConfirmModal`, deixando claro **sobre o quê** vão agir:
   - Finalizar exercício: "Finalizar **{nome}**?" / "As séries que faltam serão marcadas como feitas." [Finalizar exercício]
   - Zerar exercício: "Zerar **{nome}**?" / "As séries e o tempo deste exercício serão descartados. O resto do treino continua." [Zerar exercício] (destrutivo)
   - Finalizar dia: "Finalizar o treino de **{dia}**?" / "Você vai para a avaliação do treino." [Finalizar treino]
   - Zerar dia: "Zerar o treino de **{dia}**?" / "Todas as séries, cargas marcadas e tempos de hoje serão descartados." [Zerar treino] (destrutivo)
   - Hoje o "Zerar" do dia **não tem confirmação** ([ActiveWorkoutScreen.tsx:470](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L470)). Passa a ter.
2. O **rótulo** do botão também muda com o contexto, para o usuário saber antes de tocar: "Finalizar" / "Zerar" no modo dia, e "Finalizar exercício" / "Zerar exercício" (ou um subtítulo com o nome) no modo exercício. Se não couber, usar um ícone ou subtítulo pequeno. Os `accessibilityLabel` acompanham.
3. Zerar o exercício **não apaga** as cargas nem as observações dele: só séries e tempo. Carga é dado que o usuário inseriu.
4. Finalizar o exercício com descanso rodando: o descanso continua normalmente.

**Abordagem:**
- Lógica de "qual ação o botão executa" numa função pura (`getBottomActionMode(activeGroupId)` ou equivalente) e nas actions do store (`finishActiveExercise`, `resetActiveExercise`), com testes.
- Um único `ConfirmModal` parametrizado pelo tipo de ação, sem quatro modais.

**Aceite:**
- [ ] Sem ativo: Finalizar e Zerar agem no dia, ambos com modal. O Zerar do dia agora confirma.
- [ ] Com ativo: Finalizar marca as séries que faltam do ativo, grava o tempo e volta ao modo dia.
- [ ] Com ativo: Zerar desmarca só o ativo e descarta o tempo dele. Cargas, observações e outros exercícios ficam intactos.
- [ ] Os textos dos modais citam o nome do exercício ou do dia.
- [ ] O Pause continua global nos dois modos.
- [ ] Os rótulos dos botões mudam com o modo.
- [ ] Testes das actions e da função de modo.

---

## Docs a atualizar

- **Lote A:** `docs/telas/home.md` (F1), `docs/telas/active-workout.md` (F2), `docs/banco/workout-session-weights.md` + migration 009 (F2, **antes** do código), `docs/api/workout-store.md` (F2), `docs/funcionalidades/` com uma página nova `calendario-checkins.md` (F1), `sessao-treino.md` (F2), `persistencia-local.md` e `persistencia-supabase.md` (F2)
- **Lote B:** `docs/telas/active-workout.md` (F3, F4), `docs/api/workout-store.md` (`activeGroupId`, actions novas), `docs/funcionalidades/sessao-treino.md`, `persistencia-local.md` (novo campo, migração)
- `docs/backlog.md`: marcar as features
- Entrada no `docs/diario/` com data absoluta

## Fora do escopo

Lib de calendário, histórico de observações numa tela própria, tela de estatísticas com os tempos por exercício (fica para o plano futuro da tela de estatísticas).
