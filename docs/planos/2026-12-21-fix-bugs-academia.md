# Plano de Fix — Bugs do teste na academia (2026-12-21)

**Agente:** FIX · **Branch:** `fix/bugs-academia` · **Fase:** 1 (em paralelo com FEATURE A)
**Orquestração e divisão de arquivos:** [2026-12-21-orquestracao.md](2026-12-21-orquestracao.md)

---

## B1 — Timer de descanso para em segundo plano ou com a tela desligada

**Contexto:** o descanso congela quando o usuário troca de app ou desliga a tela.

**Causa:** `startRest` em [ActiveWorkoutScreen.tsx:253](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L253) decrementa `restRef.current -= 1` num `setInterval`. Com o app em segundo plano, o JS não roda e os ticks se perdem. O estado também é local da tela: se o usuário sai da tela, o descanso some.

**Abordagem:**
1. Mover o descanso para o `workoutStore` e persistir dentro do `ActiveWorkout`:
   `rest: { endsAt: string; totalSeconds: number } | null`
2. O tempo restante passa a ser **calculado**: `max(0, ceil((endsAt - Date.now()) / 1000))`. Criar uma função pura em `src/utils/workoutTimer.ts`.
3. Criar o hook `src/hooks/useRestTimer.ts`. Ele:
   - expõe `remainingSeconds`, `startRest(seconds)` e `skipRest()`;
   - usa um interval apenas para re-renderizar;
   - escuta `AppState` `change` → `active` para recalcular na hora.
4. Ao chegar a 0, limpar `rest` no store.
5. Extrair o modal de descanso para `src/screens/Workout/components/RestTimerModal/`, com `.tsx`, `.styles.ts` e `index.ts`. Isso prepara o terreno para a F2 (minimizar) na Fase 2.

**Aceite:**
- [ ] Inicie um descanso de 60s, vá para outro app por 30s e volte: o timer mostra cerca de 30s, não 60s.
- [ ] Inicie um descanso, desligue a tela por 20s e ligue: o timer descontou cerca de 20s.
- [ ] Se o descanso acabou enquanto o app estava fora, ao voltar o modal já fechou.
- [ ] Saia da tela de treino e volte com o descanso ativo: ele continua de onde estava.
- [ ] Testes unitários para a função pura de tempo restante.

## B2 — Cronômetro geral para em segundo plano ou com a tela desligada

**Causa:** `startTicker` em [workoutStore.ts:107](../../src/stores/workoutStore.ts#L107) faz `elapsedSeconds + 1` a cada segundo. Mesmo problema do B1.

**Abordagem:**
1. No tipo `ActiveWorkout`, substituir `elapsedSeconds` por:
   - `accumulatedSeconds: number`: tempo de todos os trechos já encerrados por pausa;
   - `resumedAt: string | null`: início do trecho atual, `null` quando pausado.
2. Função pura `computeElapsedSeconds(activeWorkout, now)` em `src/utils/workoutTimer.ts`.
3. O ticker do store vira só um "re-render clock". Uma opção é o hook `useElapsedSeconds()`, que lê o store, recalcula a cada 1s e também no `AppState` `active`.
4. `pause` acumula `now - resumedAt` em `accumulatedSeconds` e zera `resumedAt`. `resume` define `resumedAt = now`.
5. **Migração:** ao hidratar do AsyncStorage um objeto antigo com `elapsedSeconds`, converter para `accumulatedSeconds = elapsedSeconds`. Se não estiver pausado, usar `resumedAt = now`. Não perder treino em andamento.
6. Atualizar quem lê `elapsedSeconds`: `finishWorkout` / `durationSeconds`, `WorkoutFeedbackScreen` e outros (fazer grep).

**Aceite:**
- [ ] Com o treino rodando, minimize por 1 min e volte: o cronômetro avançou cerca de 1 min.
- [ ] Com a tela desligada por 1 min: avançou cerca de 1 min.
- [ ] Com o treino pausado, minimize por 1 min: **não** avançou.
- [ ] Mate o app e reabra: o tempo continua correto. Se não estava pausado, inclui o tempo com o app fechado.
- [ ] Um treino salvo no formato antigo do AsyncStorage carrega sem erro.
- [ ] O `durationSeconds` da sessão salva bate com o cronômetro.
- [ ] Testes unitários para `computeElapsedSeconds`: rodando, pausado e várias pausas.

## B3 — Cronômetro geral quebra em duas linhas

**Causa:** `HeaderLeft` e `HeaderRight` têm `width: 120px` fixos ([ActiveWorkoutScreen.styles.ts:24-45](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.styles.ts#L24-L45)). O `HeaderCenter` fica estreito para `00:04:04` em 32px.

**Abordagem:**
- Reduzir a largura das laterais. O `HeaderLeft` só precisa caber o botão voltar.
- Em `TimerText`, usar `numberOfLines={1}` + `adjustsFontSizeToFit` como rede de segurança.
- **Atenção:** na Fase 2, a F2 coloca uma caixinha de descanso minimizado **ao lado** do cronômetro, no `HeaderRight`. O layout precisa deixar espaço para isso: timer + caixa de cerca de 90px na mesma linha.

**Aceite:**
- [ ] `00:04:04` e `01:23:45` aparecem numa única linha numa tela de 360dp de largura.
- [ ] O cronômetro continua centralizado visualmente.

## B4 — Accordion da Home mostra "Começar Treino" com treino em andamento

**Contexto:** o botão de play da barra inferior mostra "Voltar". O botão do accordion continua com "Começar Treino".

**Verificação feita:** o botão **não** zera o treino. `openWorkout` em [HomeScreen.tsx:234](../../src/screens/Home/HomeScreen/HomeScreen.tsx#L234) sempre abre o `activeWorkout` existente, mesmo que o accordion seja de outro dia. O problema é o texto e o comportamento confuso.

**Abordagem (decidida):**
- Accordion do **mesmo dia** do treino ativo: botão "Retomar treino", que abre o treino.
- Accordion de **outro dia**, com treino ativo: o botão "Começar Treino" abre um modal de confirmação: "Você tem o treino **{dayName}** em andamento".
  - [Retomar {dayName}] → abre o treino ativo.
  - [Zerar e começar este] → `cancelActiveWorkout()` e depois navega para o novo dia.
  - Fechar o modal (X, toque fora ou voltar do Android) não faz nada.
- Sem treino ativo: comportamento atual.
- O modal segue o padrão visual dos modais existentes, em pasta de componente própria se passar de cerca de 30 linhas.

**Aceite:**
- [ ] Com o treino Push ativo, o accordion do Push mostra "Retomar treino" e abre o treino sem perder séries nem cargas.
- [ ] Com o Push ativo, tocar em "Começar Treino" no Pull abre o modal. "Retomar Push" abre o Push intacto. "Zerar e começar este" abre o Pull zerado.
- [ ] Sem treino ativo, nada mudou.
- [ ] Os botões do modal têm `accessibilityLabel`.

## B5 — Overlay dos modais não cobre a status bar

**Causa:** no Android, um `<Modal transparent>` sem `statusBarTranslucent` não desenha atrás da status bar. A área roxa de cima fica sem a camada escura (print 2).

**Abordagem:** adicionar `statusBarTranslucent` em **todos** os `<Modal>` do app (são 8 arquivos; fazer grep por `<Modal`). Confirmar que o conteúdo do modal não fica embaixo da status bar. O overlay é centralizado, então não deve haver problema, mas verifique os modais ancorados no topo.

> O modal de carga (`WeightModal`) da ActiveWorkoutScreen é da FEATURE A na Fase 1. A FEATURE A também adiciona `statusBarTranslucent` nele. O revisor confere.

**Aceite:**
- [ ] Com o modal de descanso aberto, a status bar também fica escurecida pela camada.
- [ ] O mesmo vale para todos os outros modais do app.

## B6 — Teclado cobre os campos no Login

**Causa:** o `Container` é um `KeyboardAvoidingView` com `behavior="height"` no Android ([LoginScreen.tsx:37](../../src/screens/Auth/LoginScreen/LoginScreen.tsx#L37)). Somado ao `adjustResize` do manifest e ao edge-to-edge do RN 0.84, o redimensionamento não acontece como esperado. O `justifyContent: 'center'` no `contentContainerStyle` também atrapalha o scroll.

**Abordagem:**
- Ajustar para que o `ScrollView` ganhe espaço inferior igual à altura do teclado e role até o input focado. Opções:
  - `behavior="padding"` nas duas plataformas;
  - ou um listener de `Keyboard` que aplica `paddingBottom`.
- Testar a combinação com `adjustResize`.
- Remover o style inline (`contentContainerStyle={{...}}`) a favor de styled-components, como pede a regra do CLAUDE.md. Se precisar de `contentContainerStyle`, usar `attrs` no styled.
- **Aplicar a mesma correção** em `RegisterScreen`, `RecoverPasswordScreen` e `ResetPasswordScreen`, que usam o mesmo padrão. Se fizer sentido, extrair para um componente `KeyboardAwareScreen` em `src/components/`.

**Aceite:**
- [ ] Ao focar no campo senha com o teclado aberto, o campo e o botão "Entrar" ficam visíveis ou alcançáveis por scroll.
- [ ] Com o teclado aberto, dá para rolar a tela inteira (scroll-y).
- [ ] Ao fechar o teclado, o layout volta ao normal.
- [ ] O mesmo comportamento vale para Cadastro, Recuperar senha e Redefinir senha.

---

## Docs a atualizar

- `docs/telas/active-workout.md`, `home.md`, `login.md` (e as outras telas de auth, se forem alteradas)
- `docs/api/workout-store.md`: novo formato do `ActiveWorkout` e o `rest` no store
- `docs/funcionalidades/sessao-treino.md`
- `docs/funcionalidades/persistencia-local.md`: formato do AsyncStorage mudou, com migração
- Entrada em `docs/diario/2026-12-21.md`

## Fora do escopo do FIX

Minimizar o descanso, vibração e notificação (Fase 2). Cronômetro por exercício (FEATURE A). Refatorar o resto do `ActiveWorkoutScreen.tsx`.
