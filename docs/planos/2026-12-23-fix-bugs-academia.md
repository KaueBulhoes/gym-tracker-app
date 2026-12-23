# Plano de Fix — Bugs do teste na academia (2026-12-23)

**Agente:** FIX · **Branch:** `fix/bugs-academia-2` · **Fase:** 1 (em paralelo com FEATURE A)
**Orquestração, glossário e divisão de arquivos:** [2026-12-23-orquestracao.md](2026-12-23-orquestracao.md)

Ordem sugerida: B3 → B1 → B4 → B2. O B3 bloqueia a Fase 2. O B2 é o que mais depende de diagnóstico.

---

## B1 — Teclado cobre os campos (modal de carga, tela de avaliação e outras)

**Contexto:** é o mesmo sintoma do login (corrigido em 2026-12-21 com o `KeyboardAwareScreen`). A tela não se adapta ao teclado e fica fixa.

**Causa (já verificada):** com RN 0.84 edge-to-edge (targetSdk 36), o `adjustResize` do manifest **não** redimensiona a janela. Toda tela ou modal com input precisa compensar o teclado por conta própria. Veja o comentário em [KeyboardAwareScreen.tsx](../../src/components/KeyboardAwareScreen/KeyboardAwareScreen.tsx).
- [WeightModal.tsx](../../src/screens/Workout/components/WeightModal/WeightModal.tsx): `<Modal>` sem nenhum `KeyboardAvoidingView`. O card fica centralizado e o teclado cobre os inputs e o "Salvar". Com "Cargas diferentes por série", a lista também não rola.
- [WorkoutFeedbackScreen.tsx](../../src/screens/Workout/WorkoutFeedbackScreen/WorkoutFeedbackScreen.tsx): `KeyboardArea behavior={Platform.OS === 'ios' ? 'padding' : undefined}`. No Android não faz nada, então o teclado cobre o campo "Comentários".
- [WorkoutDayScreen.tsx:453](../../src/screens/Workout/WorkoutDayScreen/WorkoutDayScreen.tsx#L453): `behavior='height'` no Android, que é exatamente o padrão que quebrava o login. Também tem `style={{ flex: 1 }}` inline.

**Abordagem:**
1. **WeightModal:** dentro do `<Modal>`, envolver o overlay num `KeyboardAvoidingView behavior="padding"` (nas duas plataformas, como no `KeyboardAwareScreen`). O conteúdo do `ModalCard` vai para um `ScrollView` com `max-height` (ex.: 80% da tela) e `keyboardShouldPersistTaps="handled"`. O "Salvar" precisa estar visível ou alcançável por scroll com o teclado aberto.
   - O card precisa continuar funcionando com mais campos: a F2 (Fase 1, em paralelo) adiciona campos de observação dentro desse card. Deixe o `ScrollView` preparado para conteúdo longo.
2. **WorkoutFeedbackScreen:** usar `behavior="padding"` também no Android. Garantir que o `ScrollView` role até o `CommentInput` focado e que o `Footer` (botão "Concluir") suba junto com o teclado. Remover o `contentContainerStyle={{...}}` inline em favor de `attrs` no styled.
3. **WorkoutDayScreen:** mesma correção. Remover o `style={{ flex: 1 }}` inline.
4. **Auditoria nas outras telas** (você pediu para verificar a existência do bug em outras telas). Testar mentalmente e corrigir onde houver input:
   - `OnboardingScreen`, `SettingsScreen` (vários `Input`), `AddWorkoutPlanScreen`, `CustomDayForm`;
   - modal "Sua ficha venceu" da `HomeScreen` (TextInput em [HomeScreen.tsx:515](../../src/screens/Home/HomeScreen/HomeScreen.tsx#L515)). Mexa **só** no modal: a linha de métricas da Home é da FEATURE A;
   - busca dentro do `Select` / `ChipSelect`, se houver.
   - Telas com ScrollView de formulário usam o `KeyboardAwareScreen`, ou uma variante dele se o layout tiver header/footer fixos.
   - Para modais, considerar um componente reutilizável `KeyboardAwareModal` em `src/components/` (pasta própria, `.tsx` + `.styles.ts` + `index.ts`) e usá-lo em todos os modais com input.
5. Registrar no relatório final a **lista de telas auditadas**, marcando o que tinha bug e o que já estava ok.

**Aceite:**
- [ ] Modal de carga: ao focar um input, o input e o botão "Salvar" ficam visíveis ou alcançáveis por scroll. Com "Cargas diferentes por série" e 6 séries, dá para rolar até a última.
- [ ] Tela de avaliação: ao focar "Comentários", o campo e o botão "Concluir" ficam visíveis.
- [ ] Edição do dia (`WorkoutDayScreen`): os inputs não ficam atrás do teclado.
- [ ] Ao fechar o teclado, todos os layouts voltam ao normal (sem buraco no fim da tela).
- [ ] Login e cadastro continuam funcionando (não regrediu).
- [ ] Lista de telas auditadas no relatório.

## B2 — Celular bloqueado não vibra no fim do descanso

**Contexto:** com o celular bloqueado no bolso, o usuário não percebe o fim do descanso.

**Como funciona hoje:** o `restNotificationSync` agenda uma trigger notification no notifee (canal `rest-end-v1`, importância HIGH, com vibração) para `endsAt`. Isso fica em [notificationService.ts](../../src/services/notificationService.ts) e [notificationSetup.ts](../../src/services/notificationSetup.ts). Com o app aberto, o [useRestTimer.ts](../../src/hooks/useRestTimer.ts) cancela a notificação 1,5s antes e vibra pelo `Vibration`. **A estrutura existe. É preciso descobrir por que ela não dispara bloqueado.**

**Informação do usuário (2026-12-23):** aparelho **Samsung Galaxy M55** (One UI, Android 14+). O celular vibrou com o app aberto e também com o app em segundo plano e a tela ligada. **Não vibrou com a tela bloqueada no bolso.** Isso aponta para Doze / gerenciamento de bateria da Samsung adiando o alarme (hipóteses 1 e 3), e não para canal ou permissão de notificação. Na Samsung, conferir também "Apps em suspensão" / "Apps em suspensão profunda" e o uso de bateria "Otimizado" vs "Sem restrições", e se o app aparece na lista de apps nunca suspensos.

**Hipóteses, da mais provável para a menos provável:**
1. **Alarme inexato.** No Android 14+ o `SCHEDULE_EXACT_ALARM` vem **negado por padrão**. Nesse caso o `pickAlarmType` cai para `SET_AND_ALLOW_WHILE_IDLE`, e com o celular parado no bolso (Doze) o alarme pode atrasar vários minutos. Para o usuário, parece que "não vibrou". O prompt de permissão (`promptExactAlarmPermissionOnce`) só aparece **uma vez**: se foi dispensado, nunca mais.
2. **Permissão de notificação negada** (`POST_NOTIFICATIONS`, Android 13+). Nesse caso nada é agendado, em silêncio.
3. **Otimização de bateria do fabricante** (Samsung, Xiaomi, Motorola) mata ou adia alarmes do app em segundo plano.
4. **Silencioso / Não perturbe:** a vibração da notificação é suprimida pelo sistema.
5. **Canal silenciado pelo usuário** nas configurações do Android.

**Abordagem:**
1. **Diagnóstico primeiro.** Escrever no relatório o que cada hipótese exige e como confirmar:
   - `adb shell dumpsys alarm | findstr -i gymtracker`: o alarme existe, e é exato?
   - `adb shell dumpsys notification`: estado do canal;
   - `notifee.getNotificationSettings()`: notificação e `android.alarm`;
   - `notifee.isBatteryOptimizationEnabled()`.
   Se o celular estiver conectado via adb, rodar. Se não, deixar o roteiro para você.
2. **Alarme exato garantido:** declarar `USE_EXACT_ALARM` no `AndroidManifest.xml`, mantendo o `SCHEDULE_EXACT_ALARM` para Android 12. O `USE_EXACT_ALARM` é concedido automaticamente no Android 13+. ⚠️ A Play Store restringe esse uso a apps de alarme e timer. Hoje o app é distribuído por APK próprio, então não bloqueia, mas **registre essa ressalva num ADR** (`docs/decisoes/adr-00X-alarme-exato.md`).
3. **Checagem de saúde das notificações:** no primeiro descanso de cada treino, se a notificação estiver negada, o alarme exato indisponível ou a otimização de bateria ativa, mostrar **um aviso curto e não bloqueante** no modal de descanso. Exemplo: "Para vibrar com a tela bloqueada, permita notificações" + botão "Ajustar", que abre a tela certa: `notifee.openNotificationSettings`, `openAlarmPermissionSettings` ou `openBatteryOptimizationSettings`. Lembrar que ele foi dispensado por treino, não para sempre.
4. **Notificação mais "alarme":** no `createTriggerNotification`, usar `android.category: AndroidCategory.ALARM` e `importance: HIGH`. Avaliar `fullScreenAction` (acende a tela no bloqueio) e `loopSound: false`. Se mudar config de canal, **criar um canal novo** (`rest-end-v2`): canais são imutáveis.
5. Não quebrar a regra de "vibrar uma vez só" do F3 anterior (preempt em foreground). Os testes de `restAlert` continuam passando.

**Fora do escopo:** foreground service para manter o JS vivo no descanso. Só considerar se as hipóteses 1–3 forem descartadas, e **perguntar antes**.

**Aceite:**
- [ ] Relatório de diagnóstico com a hipótese confirmada (ou o roteiro para você confirmar).
- [ ] Inicie um descanso de 30s e bloqueie a tela: o celular vibra (e toca, se não estiver no silencioso) em até cerca de 2s após o fim.
- [ ] Mesmo teste com o celular parado 5 min antes de iniciar o descanso (Doze leve): vibra no tempo certo.
- [ ] Com a notificação negada, aparece o aviso com o botão "Ajustar".
- [ ] Com o app aberto na tela de treino, continua vibrando **uma vez só**.
- [ ] Testes de `restAlert` passando, mais testes novos para a lógica da checagem de saúde (função pura).

## B3 — Desmarcar uma série de um exercício concluído não pede confirmação e deixa o estado inconsistente

> **Bloqueia a Fase 2 (F3).** Precisa estar no `development` antes da feature do play.

**Reprodução:** conclua todas as séries de um exercício (o card fica concluído e o tempo, congelado). Toque numa série já marcada:
- a série desmarca **sem confirmação**;
- o tempo registrado continua congelado no badge, e o cronômetro não volta a contar. O exercício "continua finalizado" no tempo, mas não nas séries.

**Causa (já verificada):**
- `toggleGroupSet` em [ActiveWorkoutScreen.tsx:316](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L316) só pede confirmação no checkbox do exercício (`toggleGroup`, linha 386), não na série.
- Ao desmarcar a série, `exerciseDurations` não é limpo. O `ExerciseTimerBadge` dá prioridade ao `recordedSeconds`, e o `handleExpandedChange` não cria timer quando já existe tempo gravado (`getRecordedDuration(...) === null`).

**Comportamento esperado:**
1. Exercício **concluído** + toque numa série marcada → abre o `ConfirmModal`, no mesmo padrão do checkbox do exercício:
   - título "Desmarcar série?"
   - mensagem "A série {n} de {nome} será desmarcada e o exercício volta a ficar em andamento."
   - botões [Desmarcar] (destrutivo) e [Cancelar]
2. Ao confirmar, desmarca **apenas aquela série**. Num conjugado, a série daquele índice nos dois exercícios, como é hoje. **Não** desmarca o exercício inteiro.
3. O tempo **não é perdido**: o tempo gravado vira de novo um cronômetro em andamento, com `accumulatedSeconds` igual ao tempo registrado. Ele roda se o treino não estiver pausado e é removido de `exerciseDurations`. Quando a série for remarcada, o exercício conclui de novo e grava o tempo total.
   - Isso é diferente do checkbox do exercício inteiro, que continua **descartando** séries e tempo (comportamento da F7 de 2026-12-21).
4. Exercício **não concluído**: desmarcar uma série continua livre, sem modal, como hoje.
5. Marcar uma série nunca pede confirmação.

**Abordagem:**
- Criar no `useExerciseTimer` uma action `reopenGroup(group)` que transforma a duração gravada em timer (lógica pura em `utils/exerciseTimer.ts`, com teste).
- Estado `uncheckSet: { groupId, setIndex } | null` na tela e um segundo `ConfirmModal`. Se o modal atual puder ser reaproveitado com props diferentes, melhor.
- Conferir que o efeito de sincronização (linhas 354–374) não grava o tempo de novo nem derruba o timer reaberto no mesmo render.

**Aceite:**
- [ ] Exercício concluído → tocar numa série marcada abre o modal. [Cancelar] não muda nada.
- [ ] [Desmarcar] desmarca só aquela série. O card deixa de estar concluído e as outras séries continuam marcadas.
- [ ] Depois de desmarcar, o cronômetro do exercício volta a contar **a partir do tempo que estava registrado**, não do zero.
- [ ] Remarcar a série conclui o exercício e grava o tempo total.
- [ ] Num conjugado, desmarca a série nos dois exercícios.
- [ ] Exercício em andamento → desmarcar série continua sem modal.
- [ ] Testes unitários para `reopenGroup` (função pura).

## B4 — Salvar o treino na tela de avaliação demorou muito

**Contexto:** o "Concluir" ficou carregando muito tempo e depois salvou. Pode ter sido a internet móvel, mas o fluxo tem custo próprio.

**Causa provável (já verificada no código):** [workoutService.saveSession](../../src/services/workoutService.ts#L437) faz **6 requisições em série**, cada uma esperando a anterior:
1. `supabase.auth.getUser()`: ida ao servidor de Auth só para pegar o id;
2. insert em `workout_sessions`;
3. insert em `workout_session_weights`;
4. insert em `workout_session_exercise_times`;
5. insert em `workout_session_feedback`;
6. re-fetch da sessão completa.

Em 4G com 300–800 ms de latência por ida e volta, isso dá 2–5s **no melhor caso**. Somam-se ainda:
- **Token expirado:** depois de mais de 1h de treino com o app em segundo plano, o `autoRefreshToken` pode não ter rodado, e a primeira chamada ainda faz o refresh do token (mais uma ida e volta);
- **Sem timeout:** com sinal ruim, o spinner pode ficar para sempre.

**Abordagem:**
1. **Medir antes de mudar:** logar em dev (`__DEV__`) o tempo de cada etapa. Registrar no relatório quanto cada uma custa num cenário típico, e o antes e depois.
2. Trocar `getUser()` por `getSession()`, que lê a sessão local, no `saveSession`. Avaliar fazer o mesmo no `getUserId` geral. O RLS continua protegendo, porque o `user_id` errado é barrado no banco. Documentar a decisão.
3. Inserts filhos (pesos, tempos, feedback) em **paralelo** com `Promise.all`, mantendo o rollback se qualquer um falhar.
4. **Remover o re-fetch:** montar o `WorkoutSession` retornado a partir do que foi enviado + `sessionRow` (id e timestamps do servidor). Se houver algum campo que só o servidor gera nos filhos, explicar no relatório.
5. **Timeout:** se a operação passar de cerca de 15s, abortar e mostrar uma mensagem amigável ("A conexão está lenta. Seu treino continua salvo no aparelho, tente de novo."). Mapear via `AppError` / `errorMapper`, com código novo se for preciso.
   - O `activeWorkout` **não** pode ser apagado se o save falhar: hoje já não é (`saveActiveWorkout(null)` só roda depois do sucesso). Manter.
   - Atenção ao timeout com o insert já feito: o rollback precisa cobrir isso, ou o retry cria uma sessão duplicada. Explicar no relatório como foi tratado.
6. Feedback visual: depois de cerca de 3s, o botão mostra "Salvando…" ou um texto abaixo dele, para o usuário saber que não travou.

**Fora do escopo (só registrar como sugestão no relatório):** fila offline que salva localmente e sincroniza depois.

**Aceite:**
- [ ] Relatório com o tempo por etapa antes e depois (pode ser em emulador com throttling).
- [ ] No máximo 3 idas e voltas em série no caminho feliz: sessão → (filhos em paralelo).
- [ ] Simular falha num insert filho: a sessão é revertida e o treino continua no aparelho.
- [ ] Simular rede travada: em cerca de 15s aparece a mensagem de erro, o botão volta a ficar ativo e o treino não é perdido.
- [ ] Um retry depois de erro não duplica a sessão.
- [ ] O histórico e a Home mostram a sessão salva igual a antes (cargas, feedback e tempos).
- [ ] Testes do `workoutService` (se houver mock do Supabase) ou da função que monta o `WorkoutSession` retornado.

---

## Docs a atualizar

- `docs/telas/active-workout.md` (B3), `workout-feedback.md` (B1, B4), `workout-day.md` (B1) e outras telas auditadas que tiverem mudado
- `docs/api/workout-service.md` (B4), `notification-service.md` (B2)
- `docs/funcionalidades/sessao-treino.md` (B3, B4), `persistencia-supabase.md` (B4: ordem dos inserts e timeout)
- `docs/decisoes/`: ADR do alarme exato (B2)
- Entrada em `docs/diario/2026-12-23.md`

## Fora do escopo do FIX

Play no exercício e botões contextuais (F3/F4, Fase 2). Calendário e observação (FEATURE A). Split do `ActiveWorkoutScreen.tsx` (fica na F3).
