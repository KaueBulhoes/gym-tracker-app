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

- `HeaderLeft` e `HeaderRight` têm a mesma largura (90px) para manter o cronômetro centralizado. O lado direito fica reservado para a caixa de descanso minimizado (Fase 2, F2).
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
| `useRestTimer()`                      | Hook  | `remainingSeconds`, `startRest(s)` e `skipRest()` do descanso salvo no store |

## Componentes usados

- `ExerciseAccordion` — card accordion com checkbox, nome, séries/reps, botão carga e chevron
- `Checkbox` — checkbox do exercício (marca/desmarca todas as séries)
- `SetRow` / `SetCheckbox` — linha de série individual com checkbox, reps e carga
- `WeightButton` — botão com ícone de peso e label "Carga"
- `RestTimerModal` (`src/screens/Workout/components/`) — modal com contagem regressiva mm:ss e botão "Pular"; overlay cobre a status bar (`statusBarTranslucent`)
- `WeightModal` — modal de carga com toggle cargas diferentes, inputs por série, botão "Salvar"
- `TimerActionsRow` — botões de Pausar/Retomar e Cancelar próximos ao cronômetro
- `FinishButton` — botão vermelho fixo no rodapé para finalizar treino

## Navegação

- **Vem de:** [Home](home.md) (botão "Começar" no rodapé ou dentro do accordion; retoma treino ativo quando existir)
- **Vai para:** [Feedback do Treino](workout-feedback.md) (ao clicar Finalizar — cronômetro fica pausado, salvamento acontece lá)

## Atualizações de 2026-12-21 (Lote A)

### Mini-cronômetro por exercício (F1)
- Abrir o accordion inicia um cronômetro do exercício (num par conjugado, o grupo conta como um exercício). Ele aparece abaixo do esquema de séries (`ExerciseTimerBadge`: ícone `timer-outline` + `mm:ss`).
- Fechar o accordion (ou abrir outro) sem concluir zera o cronômetro.
- Concluir o exercício (última série ou checkbox principal) para o cronômetro e registra o tempo, que fica congelado (verde) no accordion.
- Pausar o treino pausa o cronômetro do exercício; retomar continua. O descanso entre séries conta.
- O cronômetro é calculado por timestamp e persistido no `activeWorkout`. Ao voltar para a tela, o accordion com cronômetro em andamento reabre sozinho.
- Exercício concluído sem nunca ter aberto o accordion fica sem tempo.

### Modal de carga (F5)
- Extraído para `src/screens/Workout/components/WeightModal/`.
- Fecha **sem salvar** pelo "X" (`accessibilityLabel="Fechar sem salvar"`), pelo botão "Cancelar", tocando fora do card ou pelo voltar do Android. Só "Salvar" grava no store.
- Os inputs são uma cópia local feita a cada abertura.

### Desmarcar exercício concluído (F7)
- Tocar no checkbox de um exercício concluído abre o `ConfirmModal` "Desmarcar exercício?" ("As séries marcadas e o tempo registrado serão descartados.") com [Cancelar] [Desmarcar].
- "Desmarcar" desmarca todas as séries e descarta o tempo registrado; se o accordion estiver aberto, o cronômetro recomeça do zero.
- Marcar continua instantâneo. Desmarcar séries individuais continua sem modal (e mantém o tempo registrado).

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useExerciseTimer` | Hook | Regras do cronômetro por exercício |
| `useWorkoutStore.updateExerciseTiming` | Store | Persiste `exerciseTimer` / `exerciseDurations` |
| `ExerciseTimerBadge` | Componente | Mini-cronômetro do header do accordion |
| `WeightModal` | Componente | Modal de carga com fechar sem salvar |
| `ConfirmModal` | Componente | Confirmação genérica (`src/components/ConfirmModal/`) |
