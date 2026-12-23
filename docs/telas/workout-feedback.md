# Tela: Feedback do Treino

**Arquivo:** `src/screens/Workout/WorkoutFeedbackScreen/WorkoutFeedbackScreen.tsx`
**Data:** 2026-04-27

## O que o usuário faz

Após finalizar um treino, o usuário cai nessa tela para registrar como o treino foi. A tela mostra:

- **Header roxo** com "Treino concluído!" + nome do dia + botão de voltar
- **Tempo total** do treino (cronômetro grande, congelado no momento que clicou Finalizar)
- **Card motivacional** com ícone de troféu e uma mensagem aleatória de incentivo
- **Intensidade do treino** (obrigatório) — dropdown com Leve / Moderado / Intenso
- **Exercícios com dificuldade** (opcional, multi-select) — dropdown com os exercícios daquele dia, marcados com checkbox e confirmados via botão "Confirmar"
- **Comentários** (opcional) — textarea livre, max 500 chars
- **Botão Concluir** (amarelo, fixo no rodapé) — desabilitado até a intensidade ser selecionada

Ao confirmar, salva sessão + feedback no Supabase numa única operação atômica e cai na Home (com `navigation.reset` — não é possível voltar).

Se o usuário voltar pelo botão do header, retorna ao treino ativo (que está pausado). O cronômetro fica como estava — cabe ao usuário retomar manualmente.

## Dados e integrações

| Recurso | Tipo | Descrição |
| ------- | ---- | --------- |
| `useWorkoutStore.activeWorkout` | Store | Lê dados do treino para construir a sessão (planId, dayName, startedAt, accumulatedSeconds/resumedAt via `computeElapsedSeconds`, exerciseWeights, exerciseDurations) |
| `useWorkoutStore.plans` | Store | Lê o plano do treino para listar exercícios disponíveis no dropdown de dificuldade |
| `useWorkoutStore.finishWorkout(session)` | Store | Salva sessão + feedback (a session agora carrega `feedback` no payload) |
| `workout_session_feedback` | Tabela | Persistido via [workoutService.saveSession](../api/workout-service.md) |

## Componentes usados

- [Select](../api/) (novo, em `src/components/Select/`) — dropdown reutilizável que abre modal. Suporta single (intensidade) e multi (exercícios). Header do modal em fundo roxo, opções com background highlight quando selecionadas, animação `LayoutAnimation` ao tocar
- `MotivationalCard` — card com border amarela (primary) e ícone de troféu
- `KeyboardAvoidingView` — para manter o textarea acessível com teclado aberto
- Botão "Concluir" — Pressable amarelo full-width, desabilitado até intensidade ser escolhida

## Mensagens motivacionais

Array fixo com 6 frases (sorteia uma por sessão via `useMemo`). Definido no topo do arquivo da tela em `MOTIVATIONAL_MESSAGES`.

## Navegação

- **Vem de:** [Treino Ativo](active-workout.md) (botão "Finalizar" pausa o cronômetro e navega pra cá)
- **Vai para:** Home (via `navigation.reset` ao concluir, evitando voltar pra esta tela)
- **Voltar:** retorna pra [Treino Ativo](active-workout.md) (treino segue pausado, usuário pode retomar)

## Atualização 2026-12-21

- O botão "Concluir" mostra um spinner enquanto salva e tem uma trava síncrona (`useRef`) contra duplo toque, para não criar sessões duplicadas.
- A sessão enviada inclui `exerciseDurations` (tempos do [cronômetro por exercício](active-workout.md#mini-cronômetro-por-exercício-f1)), gravados em [workout_session_exercise_times](../banco/workout-session-exercise-times.md).

## Atualização 2026-12-23 — teclado (B1)

- O `KeyboardArea` usa `behavior="padding"` também no Android (antes era `undefined`, e o teclado cobria "Comentários"). Com RN 0.84 edge-to-edge o `adjustResize` não redimensiona a janela. Ao focar "Comentários", o `ScrollView` encolhe e mantém o campo focado visível; o rodapé com "Concluir" sobe junto com o teclado.
- Com o teclado aberto, o `Footer` não soma o `insets.bottom` (`useKeyboardVisible`), para o "Concluir" ficar colado no teclado sem o vão da barra de navegação.
- `contentContainerStyle` inline trocado por `attrs` no `ScrollContent` (styled). O `paddingBottom` não soma mais o `insets.bottom`: o `Footer` já reserva a área da barra de navegação.

## Atualização 2026-12-23 — salvamento lento (B4)

- Depois de 3s salvando (`useDelayedFlag(isSaving, 3000)`), aparece "Salvando… a conexão está lenta, aguarde." acima do botão.
- O erro do save (inclusive o timeout de 15s: "A conexão está lenta. Seu treino continua salvo no aparelho, tente de novo.") aparece no rodapé, acima do "Concluir" (antes ficava no fim do conteúdo rolável). O botão volta a ficar ativo e o `activeWorkout` não é apagado.
- Um novo toque em "Concluir" depois do erro não duplica a sessão (id determinístico, ver [workoutService](../api/workout-service.md)).
