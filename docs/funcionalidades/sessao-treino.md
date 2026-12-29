# Sessão de Treino

**Status:** Implementada
**Data:** 2026-04-14

## O que faz

Permite ao usuário executar um treino em tempo real com cronômetro, registrar cargas por exercício (uniforme ou por série), usar timer de descanso entre séries, pausar/retomar, cancelar treino e finalizar salvando toda a sessão no store.

O progresso do treino ativo é persistido localmente para evitar perda ao sair da tela ou reabrir o app.

## Composição

| Camada    | Arquivo                                                           | Descrição                                                                                                   |
| --------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tela      | `src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx` | Cronômetro, lista de exercícios, modais de descanso e carga                                                 |
| Store     | `src/stores/workoutStore.ts`                                      | Gerencia treino ativo persistido (`activeWorkout`), descanso, pausa/retomada/cancelamento e `finishWorkout()` |
| Utils     | `src/utils/workoutTimer.ts`                                       | Funções puras de tempo (decorrido, descanso restante) e migração do formato salvo |
| Hooks     | `src/hooks/useElapsedSeconds.ts`, `useRestTimer.ts`, `useClockTick.ts` | Re-render a cada 1s e ao voltar ao primeiro plano; o tempo vem dos timestamps |
| Modal     | `src/screens/Workout/components/RestTimerModal/`                  | Modal do descanso (minimizável, F2) |
| Componente | `src/screens/Workout/components/RestHeaderBadge/`                | Caixinha do descanso minimizado no header |
| Service   | `src/services/notificationService.ts`                             | Notificação do fim do descanso e contagem regressiva (notifee, F3) |
| Sync      | `src/services/restNotificationSync.ts`                              | Agenda/cancela as notificações quando `activeWorkout.rest` muda |
| Tipos     | `src/types/workout.ts`                                            | `WorkoutSession`, `ExerciseWeight`, `ActiveWorkout`                                                         |
| Home      | `src/screens/Home/HomeScreen/HomeScreen.tsx`                      | Botões de navegação para iniciar ou retomar treino                                                          |
| Navegação | `src/navigation/AppNavigator/AppNavigator.tsx`                    | Reidrata treino ativo salvo no bootstrap                                                                    |

## Fluxo

```
Home (botão Começar ou accordion) → ActiveWorkout (novo ou retomado)
ActiveWorkout → Pausar/Retomar (mantém progresso)
ActiveWorkout → Cancelar (descarta progresso, sem salvar sessão)
ActiveWorkout → Finalizar (pausa cronômetro) → WorkoutFeedback → Home
```

A finalização é um fluxo de duas telas: o botão Finalizar pausa o cronômetro e navega para [Feedback do Treino](feedback-treino.md), onde a sessão é efetivamente salva (sessão + cargas + feedback numa única operação).

## Dados salvos por sessão

- `id`, `planId`, `dayName`
- `startedAt`, `finishedAt`, `durationSeconds`
- `exerciseWeights[]` — carga por exercício (uniforme ou por série) e, desde 2026-12-23, `note?: string` com a observação do exercício
- `lastCompleted` é atualizado automaticamente ao finalizar e, ao abrir o app, vem da sessão mais recente salva no Supabase (`loadSessions`). Antes de 2026-12-21 ele só existia em memória: depois de reiniciar o app (ou em outro aparelho) o "próximo treino" voltava para o primeiro dia e o "Último treino" mostrava "-"

## Persistência local

- Chave AsyncStorage: `@gymtracker:active-workout`
- Estado salvo: plano/dia, `startedAt`, `accumulatedSeconds`, `resumedAt`, `rest`, `isPaused`, séries concluídas, cargas, `exerciseTimers` e `exerciseDurations` e, desde 2026-12-23, `activeGroupId` (exercício ativo, F3)
- Desde 2026-12-21 o cronômetro e o descanso são calculados por timestamp: continuam corretos em segundo plano, com a tela desligada e com o app fechado (se não pausado)
- `durationSeconds` da sessão = `computeElapsedSeconds(activeWorkout, Date.now())`, o mesmo valor do cronômetro
- Treinos salvos no formato antigo (`elapsedSeconds`) são migrados na hidratação. Detalhes em [workoutStore](../api/workout-store.md)

## Tempo por exercício (2026-12-21)

- Cada exercício (ou par conjugado) tem um mini-cronômetro. Desde 2026-12-23 (F3) ele só começa no **play** do exercício; abrir/fechar o accordion não mexe nele. Só o exercício ativo conta; os outros ficam pausados com o tempo. É registrado ao concluir. Regras em [ActiveWorkoutScreen](../telas/active-workout.md#play-no-exercício-f3). (Antes: começava ao abrir o accordion e vários podiam contar ao mesmo tempo.)
- Estado persistido no `activeWorkout`: `exerciseTimers` (cronômetros em andamento, por grupo) e `exerciseDurations` (tempos registrados por `exerciseId`).
- Ao concluir na [tela de Feedback](feedback-treino.md), `buildSessionExerciseDurations` converte os tempos para `WorkoutSession.exerciseDurations` (por nome do exercício) e o `saveSession` grava em [workout_session_exercise_times](../banco/workout-session-exercise-times.md).
- Exercícios sem tempo não geram linha.
- Salvar (desde 2026-12-23, B4): no máximo 2 idas e voltas (sessão → filhos em paralelo), timeout de 15s com mensagem amigável; rollback só em erro de banco num filho. Depois de 3s salvando, a tela de feedback mostra "Salvando… a conexão está lenta, aguarde.". Em erro, o treino continua no aparelho e o retry não duplica a sessão.
- ~~Desmarcar um exercício concluído pede confirmação e descarta o tempo (F7).~~ Removido em 2026-12-23 junto com o checkbox do exercício; o equivalente é "Zerar exercício" (F4). O modal de carga fecha sem salvar (F5).
- Desmarcar **uma série** de um exercício concluído pede confirmação ("Desmarcar série?") e reabre o exercício: o tempo registrado volta a contar a partir do valor gravado (B3, 2026-12-23). Ver [ActiveWorkoutScreen](../telas/active-workout.md#desmarcar-série-de-exercício-concluído-b3-2026-12-23). Com o play (F3): o reaberto vira o ativo se nenhum outro estiver ativo; senão fica com o tempo pausado.
- Rodapé (F4, 2026-12-23): com exercício ativo, "Finalizar" marca as séries que faltam e grava o tempo; "Zerar" desmarca as séries e descarta o tempo dele (mantém cargas e observação). Sem ativo, agem no dia. Os dois sempre confirmam; "Pause" é global.

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Util | `src/utils/exerciseTimer.ts` | Cálculo por timestamp, pausa/retomada, reabertura (`reopenExerciseTiming`) |
| Util | `src/utils/exerciseDurations.ts` | Tempos registrados e conversão para a sessão (`buildSessionExerciseDurations`) |
| Util | `src/utils/activeExercise.ts` | Exercício ativo (2026-12-23): play/troca, só o ativo corre, concluir, B3, finalizar/zerar exercício |
| Hook | `src/hooks/useExerciseTimer.ts` | Regras: play → ativo e conta, troca → anterior pausa, concluir → registra, treino pausado → pausa |
| Hook | `src/hooks/useActiveExercise.ts` / `useBottomActions.ts` | Accordion + play + confirmações; rodapé Finalizar/Zerar (F4) |
| Componente | `src/screens/Workout/components/ExerciseTimerBadge/` | Exibição do mini-cronômetro |

## Descanso: minimizar, vibração e notificação (2026-12-21, Lote B)

- **Minimizar (F2):** o modal de descanso recolhe com animação para uma caixinha ao lado do cronômetro geral, liberando a tela. `rest.minimized` é persistido. Ver [ActiveWorkoutScreen](../telas/active-workout.md#minimizar-o-descanso-f2).
- **Fim do descanso (F3):**
  - App aberto: vibra uma vez (`Vibration`). A notificação agendada é cancelada 1,5s antes do fim, para não vibrar duas vezes.
  - App em segundo plano ou tela desligada: notificação "Descanso finalizado! Bora pra próxima série 💪" com som e vibração, agendada para `rest.endsAt` (AlarmManager, dispara em Doze; pode atrasar alguns segundos).
  - Android: notificação contínua com a contagem regressiva enquanto o descanso roda.
  - As notificações são canceladas ao pular, ao iniciar outro descanso, ao finalizar ou zerar o treino, no logout e quando o descanso acaba com o app aberto.
  - A permissão de notificação é pedida no primeiro descanso. Se for negada, só a vibração em primeiro plano funciona, sem erro.
  - Tocar na notificação abre a tela de treino ativo.
- **Ícone (F4):** a linha da série mostra `⏱ 120s` em vez de "Descanso: 120s".
- Decisão da lib: [ADR-003](../decisoes/adr-003-notificacoes.md). Service: [notificationService](../api/notification-service.md).
- **Tela bloqueada (B2, 2026-12-23):** alarme exato garantido no Android 13+ (`USE_EXACT_ALARM`, [ADR-004](../decisoes/adr-004-alarme-exato.md)); a notificação é da categoria alarme e acende a tela. No primeiro descanso de cada treino, se notificação, canal, alarme exato ou bateria impedirem o aviso, o modal de descanso mostra um aviso com "Ajustar" (dispensável por treino).

## Observação do exercício (2026-12-23, Lote A — F2)

> Ajuste de 2026-12-23: começou como uma observação por série (`notes: string[]`, migration 009) e virou **um texto único por exercício** (`note`, migration 010).

- O usuário anota algo sobre o exercício (ex.: "próximo treino aumentar pra 25kg") no modal de carga, no campo "Observação" (multilinha, até 300 caracteres). Num conjugado, cada exercício tem a sua, como a carga.
- Na tela de treino, com o accordion aberto, o fim do accordion mostra ⓘ + a observação. Ver [ActiveWorkoutScreen](../telas/active-workout.md#observação-do-exercício-f2).
- **Durante o treino:** `ExerciseWeight.note` fica no `activeWorkout.exerciseWeights` (AsyncStorage). Fechar e reabrir o app mantém a observação. Treino ativo salvo no formato antigo (`notes: string[]`) é convertido ao carregar (observações não vazias, uma por linha).
- **Ao finalizar:** vai para a coluna `note text` de [workout_session_weights](../banco/workout-session-weights.md) (migration 010). Vazia = `null`. A coluna `notes` (009) está depreciada e não é mais gravada.
- **Observação sem carga:** o "Salvar" do modal grava uma entrada para cada exercício do grupo, mesmo com a carga vazia (`weights = [""]`). Essa entrada vira linha em `workout_session_weights`, então a observação não se perde.
- **Próximo treino do mesmo plano + dia:** carga e observação vêm pré-preenchidas da última sessão (`buildInitialWeights`). O usuário edita ou apaga no modal.
- Sessões salvas com `notes` (entre a 009 e a 010) carregam com as observações unidas em `note`. Sessões antigas, sem nenhuma das colunas, carregam normalmente.

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Util | `src/utils/weightInputs.ts` | Estado editável do modal (cargas + observação) e conversão para `ExerciseWeight` |
| Util | `src/utils/exerciseNote.ts` | Normalização, conversão do formato antigo e itens do bloco do accordion |
| Componente | `src/screens/Workout/components/ExerciseNoteField/` | Campo no modal de carga |
| Componente | `src/screens/Workout/components/ExerciseNoteBlock/` | Bloco no fim do accordion |
| Mapper | `src/utils/caseMapper.ts` | `weightToRow` / `rowToSession` com `note` (fallback para `notes`) |

## Séries e descanso editáveis na sessão (2026-12-29)

- O modal de edição do exercício (botão "Editar") é uma grade Série / Carga / Descanso com "+ Adicionar Série" e excluir por série.
- Séries adicionadas/excluídas e descansos alterados valem só para esta sessão: ficam no `activeWorkout.exerciseWeights` (AsyncStorage) como `setReps` / `rests` e vão para `workout_session_weights.set_reps` / `rests` ao finalizar (migration 011 — **precisa rodar no Supabase antes de usar**; sem alteração, as chaves não são enviadas).
- A tela monta o exercício da sessão com `applySetOverride` (plano + séries da sessão); séries, conclusão, rodapé e descanso usam essa versão.
- O próximo treino do mesmo plano + dia vem com séries e descansos da última sessão (`buildInitialWeights`), como carga e observação.
- Descanso também depois da última série; marcar uma série marca as anteriores; marcar sem play inicia o cronômetro do exercício; exercício concluído fecha o accordion. Ver [Treino Ativo](../telas/active-workout.md#atualizações-de-2026-12-29-ajustes-do-treino).

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Util | `src/utils/setOverrides.ts` | Exercício da sessão, descanso por série, remapeamento de séries marcadas |
| Util | `src/utils/weightInputs.ts` | Estado em linhas do modal |
| Componente | `src/screens/Workout/components/SetGridRow/` | Linha da grade |
| Store | `src/stores/workoutStore.ts` | `setActiveExerciseWeight(weight, setSources?)` |
| Mapper | `src/utils/caseMapper.ts` | `set_reps` / `rests` |
