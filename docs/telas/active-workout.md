# Tela: Treino Ativo

**Arquivo:** `src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx`
**Data:** 2026-04-14

## O que o usuário faz

Executa um treino em tempo real. Vê o cronômetro total do treino (hh:mm:ss) no topo, o nome do dia e a contagem de exercícios. Cada exercício é um accordion que expande para mostrar as séries discriminadas com carga. O usuário pode:

- Expandir um exercício para ver cada série (ex: "Série 1 x 12 — 10 kg")
- Marcar séries individuais como concluídas via checkbox (inicia o timer de descanso automaticamente)
- Marcar o exercício inteiro como concluído via checkbox no header (marca todas as séries)
- Registrar a carga (botão "Carga" com modal, toggle para cargas diferentes por série)
- Pausar e retomar o treino (botão ao lado do cronômetro)
- Cancelar o treino em andamento sem salvar sessão
- Finalizar o treino — pausa o cronômetro e navega para a [tela de Feedback](workout-feedback.md), onde a sessão é efetivamente salva

## Persistência de progresso

- O progresso do treino ativo é salvo localmente em AsyncStorage.
- Ao sair da tela e voltar, o treino continua com séries marcadas, cargas, tempo e descanso em andamento.
- Desde 2026-12-21, o cronômetro geral e o descanso são **calculados por timestamp** (relógio do sistema), não por contador `+1/s`. Eles continuam corretos com o app em segundo plano, com a tela desligada e até com o app fechado (se o treino não estava pausado, o tempo fechado conta).
- Pausado, o cronômetro não avança. O descanso não depende da pausa: segue o relógio até `rest.endsAt`.
- Se o descanso terminou com o app fora, ao voltar o modal já está fechado.

## Header

- `HeaderLeft` e `HeaderRight` têm a mesma largura (44px, só o botão voltar) para manter o cronômetro centralizado. O `HeaderCenter` é uma linha: com o descanso minimizado, a caixa (`RestHeaderBadge`, F2) fica logo à direita do cronômetro geral, alinhada verticalmente, e uma cópia invisível dela (`RestBadgeGhost`) à esquerda mantém o cronômetro no centro. Em telas estreitas o cronômetro encolhe (`adjustsFontSizeToFit`).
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

- `ExerciseAccordion` — card accordion com checkbox, nome, séries/reps, botão carga e chevron
- `Checkbox` — checkbox do exercício (marca/desmarca todas as séries)
- `SetRow` / `SetCheckbox` — linha de série individual com checkbox, reps e carga
- `WeightButton` — botão com ícone de peso e label "Carga"
- `RestTimerModal` (`src/screens/Workout/components/`) — modal com contagem regressiva mm:ss, botão "Pular" e ícone de minimizar no canto superior direito; overlay cobre a status bar (`statusBarTranslucent`)
- `RestHeaderBadge` (`src/screens/Workout/components/`) — caixinha com borda `primary` ao lado do cronômetro geral com o descanso minimizado
- `WeightModal` — modal de carga com toggle cargas diferentes, inputs por série, botão "Salvar"
- `TimerActionsRow` — botões de Pausar/Retomar e Cancelar próximos ao cronômetro
- `FinishButton` — botão vermelho fixo no rodapé para finalizar treino

## Navegação

- **Vem de:** [Home](home.md) (botão "Começar" no rodapé ou dentro do accordion; retoma treino ativo quando existir)
- **Vai para:** [Feedback do Treino](workout-feedback.md) (ao clicar Finalizar — cronômetro fica pausado, salvamento acontece lá)

## Atualizações de 2026-12-21 (Lote A)

### Mini-cronômetro por exercício (F1)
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
- No `HeaderRight` aparece o `RestHeaderBadge` (ícone `timer-outline` + `mm:ss`). Tocar nele reabre o modal com a animação inversa.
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

- O [modal de carga](../../src/screens/Workout/components/WeightModal/WeightModal.tsx) usa o `KeyboardAwareModal` (`KeyboardAvoidingView behavior="padding"` dentro do `Modal`). O `ModalCard` encolhe acima do teclado (`max-height: 100%` + `flex-shrink`) e o conteúdo fica num `CardScroll` (`ScrollView`, `keyboardShouldPersistTaps="handled"`): com "Cargas diferentes por série" dá para rolar até a última série e até "Salvar". O `CardScroll` aceita conteúdo extra (observações da série, F2).

## Atualização 2026-12-23 — aviso de descanso com a tela bloqueada (B2)

- No primeiro descanso de cada treino, o `RestTimerModal` pode mostrar o `RestAlertNotice` (abaixo de "Pular"): uma mensagem curta, por exemplo "Para vibrar com a tela bloqueada, permita notificações.", um botão "Ajustar" (`accessibilityLabel="Ajustar configurações do aviso de descanso"`) que abre a tela certa do Android e um "X" (`accessibilityLabel="Dispensar aviso neste treino"`).
- Não bloqueia: o descanso, "Pular" e minimizar continuam iguais. Dispensado ("X") ou ajustado ("Ajustar"), só volta no próximo treino. O "X" no aviso de bateria vale para sempre (até reinstalar). Lógica em `useRestAlertHealth` / [notificationService](../api/notification-service.md#atualização-2026-12-23--vibrar-com-a-tela-bloqueada-b2).

## Atualizações de 2026-12-23 (Lote A)

### Observação por série (F2)
- O modal de carga (`WeightModal`) ganhou, abaixo dos inputs de carga, a seção **"Observações"** com um campo de texto por série ("Série 1", "Série 2"…), opcional, até 120 caracteres (`SetNotesFields`, `accessibilityLabel` "Observação da série N").
- Os campos aparecem com "Cargas diferentes por série" ligado ou desligado: a observação é sempre por série. Num conjugado, seguem a aba do exercício selecionado.
- "Cancelar", X, toque fora e voltar do Android descartam as edições (cópia local, como a carga). "Salvar" grava carga e observações juntas via `setActiveExerciseWeight(..., notes)`.
- Com o accordion **aberto**:
  - a linha da série com observação mostra o ícone `information-outline` (ⓘ, cor primária) antes da carga, dentro do `SetWeight`. O `accessibilityLabel` do `SetRow` ganha ", com observação". Num conjugado, o ícone aparece se qualquer um dos dois exercícios tiver observação naquela série;
  - no fim do accordion, o bloco `SetNotesList` (separado por uma linha) lista "ⓘ **Série 2:** próximo treino aumentar pra 25kg". Num conjugado, o rótulo vira "**Supino · Série 2:** …". Só aparecem séries que ainda existem no plano: se a ficha passou de 4 para 3 séries, a observação da série 4 fica guardada mas não é exibida (e é descartada ao salvar o modal, já que a série não existe mais).
- Com o accordion fechado, nada aparece.
- No próximo treino do mesmo plano + dia, as observações vêm pré-preenchidas junto com a carga (`buildInitialWeights`).

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `SetNotesFields` | Componente | Campos de observação por série no modal de carga (`src/screens/Workout/components/SetNotesFields/`) |
| `SetNotesList` | Componente | Bloco de observações no fim do accordion (`src/screens/Workout/components/SetNotesList/`) |
| `utils/setNotes.ts` | Util | `groupSetHasNote`, `buildSetNoteItems` |
| `utils/weightInputs.ts` | Util | Estado do modal com `notes`, `updateSetNote`, `MAX_SET_NOTE_LENGTH` |
