# Tela: Treino Ativo

**Arquivo:** `src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx`
**Data:** 2026-04-14

## O que o usuário faz

Executa um treino em tempo real. Vê o cronômetro total do treino (hh:mm:ss) no topo, o nome do dia e a contagem de exercícios. Cada exercício é um accordion que expande para mostrar as séries discriminadas com carga. O usuário pode:

- Expandir um exercício para ver cada série (ex: "Série 1 x 12 — 10 kg"). Abrir/fechar é só consulta, não mexe em cronômetro (desde 2026-12-23, F3)
- Começar um exercício pelo botão de play no header do accordion (F3, 2026-12-23; substitui o checkbox do exercício)
- Marcar séries individuais como concluídas via checkbox (inicia o timer de descanso automaticamente)
- Registrar a carga (botão "Carga" com modal, toggle para cargas diferentes por série)
- Pausar e retomar o treino (botão "Pause" do rodapé, sempre global)
- "Finalizar" / "Zerar" no rodapé: agem no exercício ativo se houver, senão no dia (F4, 2026-12-23), sempre com confirmação
- Finalizar o treino (modo dia) — pausa o cronômetro e navega para a [tela de Feedback](workout-feedback.md), onde a sessão é efetivamente salva

## Persistência de progresso

- O progresso do treino ativo é salvo localmente em AsyncStorage.
- Ao sair da tela e voltar, o treino continua com séries marcadas, cargas, tempo e descanso em andamento.
- Desde 2026-12-21, o cronômetro geral e o descanso são **calculados por timestamp** (relógio do sistema), não por contador `+1/s`. Eles continuam corretos com o app em segundo plano, com a tela desligada e até com o app fechado (se o treino não estava pausado, o tempo fechado conta).
- Pausado, o cronômetro não avança. O descanso não depende da pausa: segue o relógio até `rest.endsAt`.
- Se o descanso terminou com o app fora, ao voltar o modal já está fechado.

## Header

- Desde 2026-12-29 o header junta **título do dia** (`h2`, 1 linha), **descrição** (até 2 linhas) e, abaixo, o **cronômetro geral** menor (20px). A altura do header segue o conteúdo (não usa mais a altura fixa dos outros headers).
- `HeaderLeft` e `HeaderRight` têm a mesma largura (44px, só o botão voltar) para manter a coluna central centralizada. O cronômetro fica numa linha própria (`ClockRow`): com o descanso minimizado, a caixa (`RestHeaderBadge`, F2) fica logo à direita do cronômetro geral, alinhada verticalmente, e uma cópia invisível dela (`RestBadgeGhost`) à esquerda mantém o cronômetro no centro. Em telas estreitas o cronômetro encolhe (`adjustsFontSizeToFit`).
- `TimerText` usa `numberOfLines={1}` + `adjustsFontSizeToFit` como rede de segurança; `00:04:04` e `01:23:45` cabem numa linha em 360dp.

## Dados e integrações

| Recurso                               | Tipo  | Descrição                                                  |
| ------------------------------------- | ----- | ---------------------------------------------------------- |
| `route.params.planId`                 | Param | ID do plano de treino                                      |
| `route.params.dayName`                | Param | Nome do dia (ex: "Treino A")                               |
| `useWorkoutStore.plans`               | Store | Lê exercícios do dia a partir do plano salvo               |
| `useWorkoutStore.activeWorkout`       | Store | Estado do treino ativo (tempo, séries concluídas e cargas) |
| `useWorkoutStore.pauseActiveWorkout`  | Store | Pausa o cronômetro ao clicar Finalizar (salvamento ocorre na tela de Feedback) |
| `useWorkoutStore.resumeActiveWorkout` | Store | Retoma o cronômetro do treino ativo                        |
| `useWorkoutStore.cancelActiveWorkout` | Store | Descarta treino ativo sem salvar sessão                    |
| `useElapsedSeconds()`                 | Hook  | Tempo total derivado de `accumulatedSeconds` + `resumedAt`  |
| `useRestTimer()`                      | Hook  | `remainingSeconds`, `isMinimized`, `startRest(s)`, `skipRest()`, `minimizeRest()`, `expandRest()`; vibra no fim do descanso (F3) |

## Componentes usados

- `ActiveWorkoutHeader` (`src/screens/Workout/components/`) — header com voltar, cronômetro geral e caixinha do descanso minimizado (extraído em 2026-12-23)
- `ExerciseAccordionItem` (`src/screens/Workout/components/`) — card accordion com play/✓, nome, séries/reps, mini-cronômetro, botão "Carga" e chevron; corpo com as séries e a observação (extraído em 2026-12-23)
- `ExerciseSetRow` (`src/screens/Workout/components/`) — linha de série individual com checkbox, reps, descanso e carga (o ⓘ por série saiu em 2026-12-23)
- `WorkoutBottomControls` (`src/screens/Workout/components/`) — rodapé Pause / Finalizar / Zerar com subtítulo do alvo (F4)
- `RestTimerModal` (`src/screens/Workout/components/`) — modal com contagem regressiva mm:ss, botão "Pular" e ícone de minimizar no canto superior direito; overlay cobre a status bar (`statusBarTranslucent`)
- `RestHeaderBadge` (`src/screens/Workout/components/`) — caixinha com borda `primary` ao lado do cronômetro geral com o descanso minimizado
- `WeightModal` — modal de carga com toggle cargas diferentes, inputs por série, botão "Salvar"
- `ConfirmModal` (`src/components/ConfirmModal/`) — troca de exercício ativo, desmarcar série (B3) e Finalizar/Zerar (F4)

## Navegação

- **Vem de:** [Home](home.md) (botão "Começar" no rodapé ou dentro do accordion; retoma treino ativo quando existir)
- **Vai para:** [Feedback do Treino](workout-feedback.md) (ao clicar Finalizar — cronômetro fica pausado, salvamento acontece lá)

## Atualizações de 2026-12-21 (Lote A)

### Mini-cronômetro por exercício (F1)
> **Substituído em 2026-12-23 (Lote B, F3):** o cronômetro não depende mais de abrir/fechar o accordion; só o play inicia e só o exercício ativo conta. Ver a seção "Atualizações de 2026-12-23 (Lote B)".

- Abrir o accordion inicia um cronômetro do exercício (num par conjugado, o grupo conta como um exercício). Ele aparece ao lado do esquema de séries, ex.: `3x8-10  ⏱ 02:13` (`ExerciseTimerBadge`).
- Fechar o accordion (ou abrir outro) **sem nenhuma série feita** zera o cronômetro. Com pelo menos uma série feita, o exercício está em andamento e o cronômetro continua contando com o accordion fechado (desde 2026-12-21, ajuste pós-teste). Vários exercícios podem ter cronômetro ao mesmo tempo. Se todas as séries de um exercício fechado forem desmarcadas, o cronômetro dele é descartado.
- Concluir o exercício (última série ou checkbox principal) para o cronômetro e registra o tempo, que fica congelado (verde) no accordion.
- Pausar o treino pausa o cronômetro do exercício; retomar continua. O descanso entre séries conta.
- Os cronômetros são calculados por timestamp e persistidos no `activeWorkout` (`exerciseTimers`). Ao voltar para a tela, o accordion que estava aberto sem série feita reabre sozinho.
- Exercício concluído sem nunca ter aberto o accordion fica sem tempo.

### Modal de carga (F5)
- Extraído para `src/screens/Workout/components/WeightModal/`.
- Fecha **sem salvar** pelo "X" (`accessibilityLabel="Fechar sem salvar"`), pelo botão "Cancelar", tocando fora do card ou pelo voltar do Android. Só "Salvar" grava no store.
- Os inputs são uma cópia local feita a cada abertura.

### Desmarcar exercício concluído (F7)
> **Removido em 2026-12-23 (F3):** o checkbox do exercício saiu junto com este modal. Para refazer um exercício, use "Zerar exercício" (F4) com ele ativo, ou desmarque séries (B3).

- Tocar no checkbox de um exercício concluído abre o `ConfirmModal` "Desmarcar exercício?" ("As séries marcadas e o tempo registrado serão descartados.") com [Cancelar] [Desmarcar].
- "Desmarcar" desmarca todas as séries e descarta o tempo registrado; se o accordion estiver aberto, o cronômetro recomeça do zero.
- Marcar continua instantâneo. Desmarcar uma série de um exercício **em andamento** continua sem modal. Para um exercício **concluído**, ver a seção B3 abaixo (desde 2026-12-23).

### Desmarcar série de exercício concluído (B3, 2026-12-23)
- Com o exercício concluído, tocar numa série marcada abre o `ConfirmModal` "Desmarcar série?" ("A série {n} de {nome} será desmarcada e o exercício volta a ficar em andamento.") com [Cancelar] [Desmarcar] (destrutivo). Estado da tela: `uncheckSet: { groupId, setIndex } | null`.
- [Desmarcar] desmarca **só aquela série** (num conjugado, a série daquele índice nos dois exercícios). As outras séries continuam marcadas.
- O tempo não é perdido: `useExerciseTimer.reopenGroup` transforma o tempo registrado num cronômetro em andamento com `accumulatedSeconds` igual ao tempo registrado (congelado se o treino estiver pausado) e remove o grupo de `exerciseDurations` (função pura `reopenExerciseTiming` em `src/utils/exerciseTimer.ts`). Remarcar a série conclui o exercício de novo e grava o tempo total.
- Diferente do checkbox do exercício (F7), que continua descartando séries e tempo.

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useExerciseTimer` | Hook | Regras do cronômetro por exercício |
| `useWorkoutStore.updateExerciseTiming` | Store | Persiste `exerciseTimer` / `exerciseDurations` |
| `ExerciseTimerBadge` | Componente | Mini-cronômetro do header do accordion |
| `WeightModal` | Componente | Modal de carga com fechar sem salvar |
| `ConfirmModal` | Componente | Confirmação genérica (`src/components/ConfirmModal/`) |

## Atualizações de 2026-12-21 (Lote B)

### Minimizar o descanso (F2)
- O `RestTimerModal` tem um botão só com ícone (`arrow-collapse`, `accessibilityLabel="Minimizar descanso"`) no canto superior direito do card, além de "Pular".
- Ao minimizar, o card anima com `Animated` (escala 1 → 0,25 + translação, 300 ms, `useNativeDriver`) até a posição da caixinha no header, e o overlay some junto. A posição é calculada com `measureInWindow` no `onLayout` do cronômetro geral (borda direita + gap + meia caixa), em `useRestMinimizeTarget`. No Android soma `StatusBar.currentHeight`, porque o modal é `statusBarTranslucent` e começa em y = 0. Sem medição, usa o canto superior direito.
- Com o descanso minimizado, o modal não fica montado: não há overlay e dá para abrir o modal de carga e marcar séries.
- Ao lado do cronômetro geral (linha `ClockRow` do header) aparece o `RestHeaderBadge` (ícone `timer-outline` + `mm:ss`). Tocar nele reabre o modal com a animação inversa.
- O estado fica em `activeWorkout.rest.minimized` (persistido). Sair da tela e voltar mantém o descanso minimizado.
- O descanso acabou minimizado: a caixinha some (e vibra, F3). Um novo descanso sempre começa com o modal aberto.
- O voltar do Android com o modal aberto agora **minimiza** em vez de pular (antes pulava o descanso sem querer).

### Vibração e notificação (F3)
- Com o app aberto, o fim do descanso vibra uma vez (`Vibration.vibrate([0, 400, 200, 400])`).
- Com o app em segundo plano ou a tela desligada, a notificação "Descanso finalizado!" toca e vibra (notifee). No Android, enquanto o descanso corre, uma notificação contínua mostra a contagem regressiva.
- Detalhes em [notificationService](../api/notification-service.md).

### Ícone no descanso da série (F4)
- A linha da série mostra `Série 1 x 15  •  ⏱ 120s` (ícone `timer-outline` do `MaterialCommunityIcons` dentro do `SetText`), sem a palavra "Descanso". O ícone usa a mesma cor do texto, inclusive esmaecido (`neutral400`) nas séries concluídas.
- Acessibilidade: o `SetRow` (elemento tocável) tem `accessibilityLabel` "Série 1 x 15, descanso de 120 segundos". O texto interno não repete o label.
- O texto da caixinha do descanso minimizado tem `maxFontSizeMultiplier={1.2}` para não truncar com a fonte grande do sistema.

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useRestMinimizeTarget` | Hook | Mede o destino da animação de minimizar |
| `useWorkoutStore.setActiveRestMinimized` | Store | Persiste `rest.minimized` |
| `RestHeaderBadge` | Componente | Caixinha do descanso minimizado |
| `src/utils/restDisplay.ts` | Utils | `formatRestClock`, `computeMinimizeOffset` (testados) |

## Atualização 2026-12-23 — teclado (B1)

- O [modal de carga](../../src/screens/Workout/components/WeightModal/WeightModal.tsx) usa o `KeyboardAwareModal` (`KeyboardAvoidingView behavior="padding"` dentro do `Modal`). O `ModalCard` encolhe acima do teclado (`max-height: 100%` + `flex-shrink`) e o conteúdo fica num `CardScroll` (`ScrollView`, `keyboardShouldPersistTaps="handled"`): com "Cargas diferentes por série" dá para rolar até a última série e até "Salvar". O `CardScroll` aceita conteúdo extra (campo de observação, F2).

## Atualização 2026-12-23 — aviso de descanso com a tela bloqueada (B2)

- No primeiro descanso de cada treino, o `RestTimerModal` pode mostrar o `RestAlertNotice` (abaixo de "Pular"): uma mensagem curta, por exemplo "Para vibrar com a tela bloqueada, permita notificações.", um botão "Ajustar" (`accessibilityLabel="Ajustar configurações do aviso de descanso"`) que abre a tela certa do Android e um "X" (`accessibilityLabel="Dispensar aviso neste treino"`).
- Não bloqueia: o descanso, "Pular" e minimizar continuam iguais. Dispensado ("X") ou ajustado ("Ajustar"), só volta no próximo treino. O "X" no aviso de bateria vale para sempre (até reinstalar). Lógica em `useRestAlertHealth` / [notificationService](../api/notification-service.md#atualização-2026-12-23--vibrar-com-a-tela-bloqueada-b2).

## Atualizações de 2026-12-23 (Lote A)

### Observação do exercício (F2)

> Ajuste de 2026-12-23: a primeira versão tinha um campo por série (`SetNotesFields`, `SetNotesList`, ⓘ na linha da série). A pedido do usuário virou **um texto único por exercício**.

- O modal de carga (`WeightModal`) tem, abaixo dos inputs de carga, o campo **"Observação"** (`ExerciseNoteField`): texto livre multilinha, opcional, até 300 caracteres, com contador "N/300", placeholder "Opcional. Ex.: próximo treino aumentar pra 25kg", `accessibilityLabel` "Observação do exercício".
- O campo aparece com "Cargas diferentes por série" ligado ou desligado. Num conjugado, segue a aba do exercício selecionado (cada exercício tem a sua, como a carga).
- Fica dentro do `CardScroll` do `KeyboardAwareModal`: com o teclado aberto, o card encolhe e rola até o campo e até "Salvar".
- "Cancelar", X, toque fora e voltar do Android descartam as edições (cópia local, como a carga). "Salvar" grava carga e observação juntas via `setActiveExerciseWeight(..., note)`.
- Com o accordion **aberto** e observação preenchida, o bloco `ExerciseNoteBlock` no fim do accordion (separado por uma linha) mostra "ⓘ próximo treino aumentar pra 25kg" (`information-outline`, cor primária). Num conjugado, uma linha por exercício com observação, prefixada com o nome: "ⓘ **Supino:** …". As linhas das séries não têm mais ícone.
- Com o accordion fechado, nada aparece.
- No próximo treino do mesmo plano + dia, a observação vem pré-preenchida junto com a carga (`buildInitialWeights`).

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `ExerciseNoteField` | Componente | Campo de observação no modal de carga (`src/screens/Workout/components/ExerciseNoteField/`) |
| `ExerciseNoteBlock` | Componente | Bloco da observação no fim do accordion (`src/screens/Workout/components/ExerciseNoteBlock/`) |
| `utils/exerciseNote.ts` | Util | `MAX_EXERCISE_NOTE_LENGTH`, `normalizeNote`, `legacyNotesToNote`, `migrateStoredWeights`, `buildExerciseNoteItems` |
| `utils/weightInputs.ts` | Util | Estado do modal com `notes: Record<exerciseId, string>`, `updateExerciseNote` |

## Atualizações de 2026-12-23 (Lote B)

Split antes da feature (sem mudança de comportamento): a tela caiu de ~750 para ~300 linhas. Helpers puros de grupo em `src/utils/exerciseGroups.ts`; estado do accordion em `useActiveExercise`; Finalizar/Zerar em `useBottomActions`; componentes `ActiveWorkoutHeader`, `ExerciseAccordionItem`, `ExerciseSetRow`, `WorkoutBottomControls`.

### Play no exercício (F3)
- O checkbox do header do accordion virou um botão de play (`PlayButton`, 32×32, `hitSlop` 8):
  - **parado:** `play-circle-outline` (primária), `accessibilityLabel` "Iniciar {nome}";
  - **ativo:** `play-circle` preenchido e borda do card na cor primária (2px). `accessibilityLabel` "{nome} em andamento". Tocar só abre o accordion;
  - **concluído:** `check-circle` verde, não interativo (`DoneMark`), `accessibilityLabel` "{nome} concluído". O estado concluído continua vindo das séries.
- **Abrir/fechar o accordion não mexe em cronômetro.** O usuário consulta qualquer accordion à vontade.
- **Play sem nenhum ativo:** o exercício vira o ativo (`activeGroupId`), o cronômetro dele começa (ou continua do tempo que tinha) e o accordion abre. Não bloqueia: dá para abrir e fechar outros.
- **Play em outro com um ativo:** `ConfirmModal` "Você está fazendo {A}" / "Parar e começar {B}? O tempo de {A} fica pausado e as séries feitas continuam marcadas." [Cancelar] [Começar {B}]. Confirmando, A pausa (o badge mostra o tempo parado) e B vira o ativo. Dar play em A depois (com a mesma confirmação) continua do tempo que tinha.
- **Só o cronômetro do ativo conta.** Os outros ficam pausados com o tempo acumulado (muda a regra de 2026-12-21 em que vários contavam ao mesmo tempo). Pausar o treino pausa o do ativo; retomar volta a contar só ele.
- Com o treino pausado, o play torna o exercício ativo, mas o cronômetro dele só conta ao retomar.
- Marcar séries continua igual (descanso automático, B3), inclusive em exercício não ativo.
- **Concluir:** quando a última série do exercício ativo é marcada, ele grava o tempo, deixa de ser ativo, mostra ✓ e o rodapé volta ao modo dia. Um exercício não ativo com tempo pausado também grava o tempo ao ser concluído. Exercício concluído sem nunca ter recebido play fica sem tempo.
- **Reabrir a tela ou o app:** o accordion do ativo abre sozinho (substitui a heurística antiga do "cronômetro sem série feita").
- **B3 com o play:** desmarcar uma série de exercício concluído continua pedindo confirmação. O tempo registrado volta a ser um cronômetro. Se **nenhum** outro exercício estiver ativo, o reaberto vira o ativo e o tempo volta a contar. Se **outro** estiver ativo, o reaberto fica com o tempo pausado (sem trocar o ativo em silêncio); o usuário dá play nele quando quiser. Se o exercício nunca teve tempo (concluído sem play), nada é criado.

### Rodapé controla o que estiver ativo (F4)

| Botão | Sem exercício ativo | Com exercício ativo |
|-------|---------------------|---------------------|
| **Pause** (subtítulo "tudo") | Pausa/retoma tudo | Pausa/retoma tudo (não muda) |
| **Finalizar** | Subtítulo "treino". Finaliza o dia e vai para a avaliação | Subtítulo "exercício". Marca as séries que faltam do ativo, grava o tempo e tira de ativo |
| **Zerar** | Subtítulo "treino". Zera o dia inteiro | Subtítulo "exercício". Desmarca as séries do ativo, descarta o tempo e tira de ativo. Cargas, observação e outros exercícios ficam intactos |

- Finalizar e Zerar **sempre** pedem confirmação num único `ConfirmModal` parametrizado (`buildBottomActionConfirm`):
  - "Finalizar {exercício}?" / "As séries que faltam serão marcadas como feitas." [Finalizar exercício];
  - "Zerar {exercício}?" / "As séries e o tempo deste exercício serão descartados. O resto do treino continua." [Zerar exercício] (destrutivo);
  - "Finalizar o treino de {dia}?" / "Você vai para a avaliação do treino." [Finalizar treino];
  - "Zerar o treino de {dia}?" / "Todas as séries, cargas marcadas e tempos de hoje serão descartados." [Zerar treino] (destrutivo). **O Zerar do dia agora confirma.**
- O alvo é capturado ao tocar no botão: se o ativo mudar com o modal aberto, a ação do store não faz nada (só age se o grupo ainda for o ativo).
- `accessibilityLabel`: "Finalizar treino" / "Zerar treino" no modo dia, "Finalizar exercício {nome}" / "Zerar exercício {nome}" no modo exercício.
- Finalizar o exercício com descanso rodando: o descanso continua normalmente.
- Para finalizar o dia com um exercício ativo, primeiro finalize ou zere o exercício (o botão sempre age no ativo).

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useActiveExercise` | Hook | Accordion expandido, play + confirmação de troca, séries (B3), grava o tempo ao concluir |
| `useExerciseTimer` | Hook | `start`, `completeGroup`, `reopenGroup`, `pause`, `resume` e sincronia "só o ativo conta" |
| `useBottomActions` | Hook | Modo do rodapé, rótulos, modal de confirmação e execução |
| `utils/activeExercise.ts` | Util | `startExerciseTiming`, `completeExerciseTiming`, `reopenAfterUncheck`, `syncTimersWithActive`, `finishExerciseProgress`, `resetExerciseProgress`, `getPlayState` (testados) |
| `utils/bottomActions.ts` | Util | `getBottomActionMode`, `getBottomButtonLabels`, `buildBottomActionConfirm` (testados) |
| `utils/exerciseGroups.ts` | Util | `buildGroups`, `buildSetList`, `buildGroupSetList`, labels de esquema e carga (testados) |
| `useWorkoutStore.finishActiveExercise` / `resetActiveExercise` | Store | Ações do rodapé no modo exercício |

## Atualização 2026-12-23: navegação sem duplicar a tela

- O "Zerar" do dia volta para a Home com `navigation.popTo('Home')`. Com `navigate`, o React Navigation 7 empilhava uma Home nova e deixava esta tela montada embaixo.
- O `RestTimerModal` só aparece na instância em foco (`useIsFocused`). Modais nativos aparecem por cima de qualquer tela.
- A notificação de descanso abre a tela com `navigate(..., { pop: true })` ([useRestNotificationNavigation](../../src/hooks/useRestNotificationNavigation.ts)).

## Atualizações de 2026-12-29 (ajustes do treino)

### Accordion
- O botão do header virou só o texto **"Editar"** (saiu o ícone de peso). Abre o modal de edição do exercício.
- Linha da série: `Série 1  •  Repetições: 15  •  ⏱ 60s` (antes `Série 1 x 15`). Num conjugado: `Repetições: 12 + 10`. Faixas como `8 - 10` aparecem como estão.
- O descanso aparece e dispara **também na última série** (antes só entre séries). Vale o descanso daquela série.
- O checkbox fica centralizado embaixo do botão de play (slot de 32px) e o texto da série começa alinhado com o nome do exercício.
- Marcar a série N marca também as anteriores que estavam desmarcadas; o descanso começa normalmente.
- Marcar uma série sem ter apertado o play inicia o cronômetro do exercício (sem confirmação; o exercício que estava ativo fica pausado com o tempo dele). Se a marcação já conclui o exercício, não inicia (não há tempo a medir).
- Exercício concluído (última série marcada ou "Finalizar exercício") **fecha o accordion**. Exercício já concluído que o usuário reabre continua aberto.

### Modal de edição (antigo modal de carga)
- Grade com colunas **Série / Carga / Descanso**. Carga e descanso são caixas editáveis (fundo mais escuro que o card, `theme.colors.background`, com borda); toque edita direto.
- Lixeira no fim de cada linha exclui a série (a última que sobrar não pode ser excluída). **"+ Adicionar Série"** abaixo das linhas copia repetições, carga e descanso da última série.
- "Cargas diferentes por série" continua: desligado, editar qualquer linha muda a carga de todas. **Atualizado no mesmo dia (fix):** virou **"Séries diferentes"**, ver abaixo.
- Num conjugado, cada aba tem suas séries; o descanso de uma série é editado nos dois exercícios ao mesmo tempo (o descanso do par é um só).
- As mudanças valem **só para a sessão** (o plano não muda) e ficam em `ExerciseWeight.setReps` / `ExerciseWeight.rests`. As séries marcadas acompanham a série certa quando outras são excluídas (`remapCompletedSets`).
- Observação, Cancelar/X (descartam) e Salvar seguem iguais. O card passou de 300px fixos para `max-width: 340px`.

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `SetGridRow` | Componente | Linha da grade (número, carga, descanso, excluir) — `src/screens/Workout/components/SetGridRow/` |
| `utils/setOverrides.ts` | Util | `applySetOverride` (exercício da sessão), `getSetRest`, `remapCompletedSets`, `toWeightModalExercises` (testados) |
| `utils/weightInputs.ts` | Util | Estado do modal em linhas (`rows`) e operações `addSetRow`, `removeSetRow`, `updateRowWeight`, `updateRowRest`, `setDifferentWeights`, `toSetSources` (testados) |
| `utils/workoutTimer.ts` | Util | `formatClock` (HH:MM:SS), compartilhado com a Home |
| `useWorkoutStore.setActiveExerciseWeight(weight, setSources?)` | Store | Grava o `ExerciseWeight` inteiro e remapeia as séries marcadas |
| `workout_session_weights.set_reps` / `rests` | Tabela | Migration 011, ver [workout_session_weights](../banco/workout-session-weights.md) |

### Fix 2026-12-29 — "Séries diferentes"

- Bug: o switch "Cargas diferentes por série" não fazia diferença visível. Todas as linhas continuavam editáveis, e só a carga era sincronizada (o descanso não).
- O switch virou **"Séries diferentes"**, porque o modal edita carga e descanso. Embaixo do título aparece uma dica: "A série 1 vale para todas." (desligado) ou "Carga e descanso editados em cada série." (ligado).
- **Desligado:** só a série 1 é editável. As outras linhas ficam esmaecidas (`SetGridRow` com `locked`) e copiam a carga **e o descanso** da série 1. Desligar o switch copia a série 1 para todas.
- **Ligado:** cada série é editada à parte.
- Ao abrir, o switch já vem ligado se a carga é por série **ou** se os descansos salvos são diferentes entre si.
- Adicionar e excluir séries funciona nos dois modos. Num conjugado, o descanso continua sincronizado entre os dois exercícios.
- `updateRowRest(state, exerciseId, index, text)` ganhou `exerciseId` para saber o modo do exercício (testado em `__tests__/weightInputs.test.ts`).

### Fix 2026-12-29 — desmarcar série desmarca as seguintes

- Espelho de "marcar a série N marca as anteriores": **desmarcar a série N desmarca ela e todas as seguintes** (`uncheckFrom` em `useActiveExercise`, nos dois exercícios de um conjugado).
- Exercício em andamento: desmarca direto. Exercício concluído: continua pedindo confirmação (B3). O título vira "Desmarcar séries?" e a mensagem diz "As séries N a M de {exercício} serão desmarcadas…" quando há mais de uma. Para a última série, o texto continua no singular.
- Novo helper `countGroupSets(group)` em `src/utils/exerciseGroups.ts` (número de linhas de séries do grupo; num par, o exercício com mais séries), testado.

### Ajuste 2026-12-29 — header com título, card de progresso e accordions iguais

- **Header:** título e descrição do dia saíram da seção abaixo do header e foram para dentro dele, acima do cronômetro geral (agora menor). O descanso minimizado continua à direita do cronômetro; a animação de minimizar mira o mesmo ponto (medido no `onLayout` do cronômetro, `useRestMinimizeTarget` sem mudança).
- **Card de progresso** (fixo abaixo do header, `WorkoutStatsBar` com `compact`): duas colunas.
  - **Volume** — soma de carga × repetições das séries **marcadas** (`computeWorkoutProgress` em `src/utils/workoutProgress.ts`). Reps em faixa (`8-10`) usam o primeiro número; reps sem número (`falha`) e séries sem carga somam 0. Exibido arredondado com separador de milhar (`1.250 kg`).
  - **Séries** — `feitas/total`, contando as séries da sessão (já com as séries adicionadas/removidas no modal de edição).
- **Accordion com altura padrão:** nome do exercício (ou do par conjugado) e esquema de séries em **uma linha** cada, com reticências; a linha do esquema tem altura fixa com ou sem o mini-cronômetro. Todos os cards fechados ficam com a mesma altura. O nome completo continua no `accessibilityLabel` e no modal de edição.

