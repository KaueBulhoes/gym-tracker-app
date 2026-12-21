# Plano de Features — Melhorias do teste na academia (2026-12-21)

**Orquestração e divisão de arquivos:** [2026-12-21-orquestracao.md](2026-12-21-orquestracao.md)

| Lote | Agente | Branch | Fase | Features |
|------|--------|--------|------|----------|
| A | FEATURE A | `feat/melhorias-academia-a` | 1 (em paralelo com o FIX) | F1, F5, F6, F7, F8 |
| B | FEATURE B | `feat/melhorias-academia-b` | 2 (após o merge da Fase 1) | F2, F3, F4 |

---

# Lote A

## F1 — Mini-cronômetro por exercício (com persistência no banco)

**Objetivo:** medir o tempo de execução de cada exercício para métricas futuras. O app vai ter foco em estatística.

**Regras:**
1. O cronômetro **começa** quando o accordion do exercício é aberto. Num par conjugado, o grupo inteiro conta como um exercício.
2. Se o accordion for **fechado** sem o exercício estar concluído, o cronômetro **zera**. Abrir outro accordion fecha o atual, então a mesma regra vale.
3. Quando o exercício é **concluído** (todas as séries marcadas ou o checkbox principal), o cronômetro **para e registra** o tempo.
4. Com o exercício concluído, o accordion mostra o tempo registrado, congelado. Reabrir o accordion não reinicia nada.
5. **Pausar o treino pausa o cronômetro do exercício** (decisão tomada). Retomar o treino retoma o cronômetro.
6. O tempo de descanso entre séries **conta** no tempo do exercício.
7. Desmarcar um exercício concluído (com a confirmação da F7) **descarta** o tempo registrado. O cronômetro volta a contar de zero se o accordion estiver aberto.
8. Um exercício concluído sem nunca ter aberto o accordion fica sem tempo (`null`). Não inventar valor.

**Abordagem:**
- Fazer por **timestamp**, como o FIX faz no B1/B2. Não usar contador.
- No `ActiveWorkout`:
  - `exerciseTimer: { groupId: string; accumulatedSeconds: number; resumedAt: string | null } | null`
  - `exerciseDurations: Record<string, number>`, chaveado por exerciseId. Num par, os dois exercícios recebem o mesmo valor.
- Persistir no AsyncStorage junto com o resto (`saveActiveWorkout`). Fechar o app não perde o cronômetro.
- Lógica pura em `src/utils/exerciseTimer.ts`, com testes. Hook `src/hooks/useExerciseTimer.ts`.
- UI: um mini-timer (ex.: ícone `timer-outline` + `02:13`) no header do accordion, abaixo ou ao lado do `schemeLabel`. Visível só com o accordion aberto ou com o exercício concluído.
- **Banco (documentar em `docs/banco/` ANTES de implementar):**
  - Nova tabela `workout_session_exercise_times`:
    - `id uuid pk`
    - `session_id uuid fk → workout_sessions on delete cascade`
    - `exercise_name text` (desnormalizado, mesmo padrão de `workout_session_weights`)
    - `duration_seconds integer not null`
    - `created_at timestamptz default now()`
  - Índices: `session_id`, `exercise_name`. RLS via join com `workout_sessions.user_id = auth.uid()`.
  - Migration `docs/banco/migrations/007_workout_session_exercise_times.sql`. **O usuário roda a migration manualmente no Supabase**: avisar no relatório final.
  - `workoutService.saveSession` insere os tempos junto com os pesos. Erro → `throw mapDatabaseError(error)`.
  - Ao carregar sessões (`fetchSessions` ou equivalente), trazer os tempos para o tipo `WorkoutSession`. Opcional nesta fase, mas o tipo já deve ficar pronto.

**Aceite:**
- [ ] Abrir o accordion inicia o mini-timer. Fechar sem concluir zera. Reabrir começa do 0.
- [ ] Ao concluir a última série, o timer para e mostra o tempo final, congelado.
- [ ] Pausar o treino congela o timer do exercício. Retomar continua.
- [ ] Minimizar o app por 1 min com o accordion aberto: o timer avançou cerca de 1 min.
- [ ] Ao finalizar o treino, a tabela `workout_session_exercise_times` recebe uma linha por exercício cronometrado, com a duração correta.
- [ ] Exercícios sem tempo não geram linha.
- [ ] Docs em `docs/banco/workout-session-exercise-times.md` (+ `index.md`) escritos antes do código.
- [ ] Testes unitários da lógica pura.

## F5 — Botão de fechar no modal de carga (sem salvar)

**Contexto:** hoje só dá para sair salvando. O voltar do Android já descarta, porque `onRequestClose={closeWeightModal}`, mas não existe botão visível.

**Abordagem:**
- Adicionar um botão "X" no canto superior do `WeightModal` e/ou um botão secundário "Cancelar" ao lado de "Salvar". Ambos chamam `closeWeightModal`.
- Os inputs já são estado local copiado na abertura (`openWeightModal`), então fechar sem salvar não altera o store. Manter assim.
- Tocar fora do modal (no overlay) também fecha sem salvar.
- Adicionar `statusBarTranslucent` neste `<Modal>` (bug B5, ver orquestração).
- Considerar extrair o modal de carga para `src/screens/Workout/components/WeightModal/`, porque o arquivo da tela passa de 700 linhas.

**Aceite:**
- [ ] Edite a carga de 20 para 30, toque em X: o exercício continua com 20 kg.
- [ ] Reabra o modal: ele mostra 20, não 30.
- [ ] Edite e toque em "Salvar": salva normalmente.
- [ ] O X tem `accessibilityLabel="Fechar sem salvar"`.

## F6 — Loaders onde houver espera

**Abordagem:** auditar todas as ações assíncronas dos stores (`workoutStore`, `profileStore`, `exerciseStore`, `authStore`) e as telas que dependem delas. Hoje só Auth, Onboarding e Settings têm loading no botão. Candidatos a verificar:
- **Home**: primeira carga de planos e sessões. Mostrar skeleton ou `ActivityIndicator` no lugar de "sem plano" enquanto carrega, para evitar o flash do estado vazio.
- **WorkoutFeedbackScreen**: salvar a sessão ao finalizar. O botão precisa de `isLoading` e bloquear duplo toque.
- **WorkoutPlansScreen**: excluir e ativar plano.
- **AddWorkoutExercisesScreen**: hoje mostra o texto "Salvando...". Trocar pelo `Button isLoading`, se possível.
- **StatisticsScreen** e **Gráfico de evolução**: carregamento de dados.
- **Exercises**: já tem `refreshing` e o estado vazio. Só conferir.

Criar o componente reutilizável `src/components/Loader/` (`ActivityIndicator` centralizado + texto opcional) para os loaders de tela inteira.

**Aceite:**
- [ ] Uma lista no relatório de cada ação assíncrona encontrada e do que foi feito (loader adicionado ou não precisa).
- [ ] Nenhum botão de ação de rede permite duplo envio.
- [ ] A Home não mostra o estado vazio enquanto ainda está carregando.

## F7 — Confirmação ao desmarcar um exercício concluído

**Abordagem:** em `toggleGroup` ([ActiveWorkoutScreen.tsx:339](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L339)), se o grupo **já está concluído**, abrir o modal "Desmarcar exercício?" com o texto "As séries marcadas e o tempo registrado serão descartados." e as opções [Cancelar] [Desmarcar].
- Marcar (não concluído → concluído) continua instantâneo, sem modal.
- Desmarcar **séries individuais** continua sem modal (fora do escopo).
- Integrar com a F1: confirmar o desmarcar limpa o `exerciseDurations` do grupo.

**Aceite:**
- [ ] Tocar no checkbox de um exercício concluído abre o modal. "Cancelar" não muda nada.
- [ ] "Desmarcar" desmarca todas as séries e descarta o tempo.
- [ ] Tocar no checkbox de um exercício não concluído marca direto.

## F8 — Logo / ícone do app

**Abordagem:**
- Criar um símbolo simples e genérico (ex.: halter estilizado ou "GT") nas cores do tema: roxo `secondary` e amarelo `primary`. A fonte é SVG em `src/assets/logo/logo.svg`.
- **Android:** adaptive icon via vector drawable, sem lib.
  - `res/drawable/ic_launcher_foreground.xml` + `res/values/ic_launcher_background.xml` (cor)
  - `res/mipmap-anydpi-v26/ic_launcher.xml` e `ic_launcher_round.xml`
  - Manter os PNGs legados nas `mipmap-*dpi`, regerados se der.
- **iOS:** gerar os PNGs do `AppIcon.appiconset`. Se não houver ferramenta disponível sem instalar dependência, **não instalar nada**: deixar o SVG e registrar como pendência no relatório.
- Opcional: usar o mesmo símbolo na tela de Login, no lugar ou acima do título "Gym Tracker".

**Aceite:**
- [ ] Ao instalar no Android, o ícone novo aparece no launcher (redondo e quadrado).
- [ ] O SVG fonte está versionado em `src/assets/logo/`.
- [ ] O status do iOS está explícito no relatório (feito ou pendente).

---

# Lote B (Fase 2, depois do merge do FIX)

Base: o descanso já está no store com `rest.endsAt`, há o componente `RestTimerModal` e o hook `useRestTimer` (do B1).

## F2 — Minimizar o descanso para o header

**Abordagem:**
- O `RestTimerModal` ganha um botão "Minimizar" (ícone `arrow-collapse` / `chevron-up`), além de "Pular".
- Ao minimizar:
  - o modal **anima** (`Animated`: escala + translação) até a posição ao lado do cronômetro geral e some;
  - no `HeaderRight`, aparece uma caixinha com borda (cor `primary`) mostrando a contagem `00:58`.
- Com o descanso minimizado, **não há overlay**: o usuário usa a tela normalmente (editar carga, marcar série).
- Tocar na caixinha reabre o modal, de preferência com a animação inversa.
- Persistir `rest.minimized: boolean` no store, para manter o estado ao sair e voltar da tela.
- Quando o descanso acaba com ele minimizado, a caixinha some (e vibra, F3).
- Se iniciar um novo descanso (marcar outra série) com ele minimizado, o modal abre de novo. Comportamento padrão.

**Aceite:**
- [ ] O botão minimizar leva o modal até o lado do cronômetro com uma animação perceptível (cerca de 250–350 ms).
- [ ] Com ele minimizado, dá para abrir o modal de carga e marcar séries.
- [ ] Tocar na caixinha reabre o modal com o tempo correto.
- [ ] O cronômetro geral e a caixinha cabem na mesma linha (respeitar o B3).
- [ ] Minimizar, sair da tela e voltar: continua minimizado e com o tempo correto.

## F3 — Vibração e notificação ao fim do descanso

**Dependência aprovada:** `@notifee/react-native`.
- Antes de instalar, **confirmar a compatibilidade com RN 0.84 / New Architecture**. Se não for compatível, parar e reportar, sem instalar alternativa sem aprovação.
- Requer rebuild nativo e `pod install`.

**Abordagem:**
- **App em primeiro plano:** `Vibration.vibrate([0, 400, 200, 400])` (API nativa do RN) quando `remainingSeconds` chega a 0. Adicionar `<uses-permission android:name="android.permission.VIBRATE" />` no manifest.
- **App em segundo plano ou tela desligada:**
  - Ao iniciar o descanso, agendar com o notifee uma trigger notification para `endsAt`, com vibração e som, num canal "Descanso" de alta importância. O texto é "Descanso finalizado! Bora pra próxima série 💪".
  - Usar `alarmManager: { allowWhileIdle: true }`.
  - Enquanto o descanso roda, mostrar uma notificação contínua com o cronômetro em contagem regressiva (`showChronometer`, `chronometerDirection: 'down'`).
- Cancelar as duas notificações ao pular, ao iniciar outro descanso, ao finalizar ou zerar o treino, e quando o descanso acaba em primeiro plano (para não vibrar duas vezes).
- Pedir a permissão `POST_NOTIFICATIONS` (Android 13+) no primeiro descanso. Se for negada, o app segue funcionando só com a vibração em primeiro plano.
- Tocar na notificação abre o app na ActiveWorkoutScreen.
- Encapsular em `src/services/notificationService.ts`.

**Aceite:**
- [ ] Com o app aberto, o fim do descanso vibra uma vez.
- [ ] Com a tela desligada, o fim do descanso mostra a notificação e vibra (pode atrasar alguns segundos por causa do Doze, que é aceitável).
- [ ] Pular o descanso cancela a notificação agendada.
- [ ] Se a permissão for negada, não há crash.
- [ ] O documento `docs/decisoes/adr-003-notificacoes.md` justifica o notifee.

## F4 — Trocar "Descanso:" por um ícone de relógio no accordion

**Abordagem:** em [ActiveWorkoutScreen.tsx:603](../../src/screens/Workout/ActiveWorkoutScreen/ActiveWorkoutScreen.tsx#L603), trocar `•  Descanso: 120s` por `•  [ícone timer-outline] 120s`. O ícone é um `MaterialCommunityIcons` inline, alinhado ao texto e com a mesma cor do texto (incluindo o estado `$checked`). O ícone precisa de `accessibilityLabel` ou de um texto acessível equivalente: "descanso de 120 segundos".

**Aceite:**
- [ ] A linha da série mostra `Série 1 x 15 • ⏱ 120s`, sem a palavra "Descanso".
- [ ] O ícone fica alinhado verticalmente e esmaecido nas séries concluídas, como o texto.

---

## Docs a atualizar (os dois lotes)

- `docs/banco/workout-session-exercise-times.md` + `docs/banco/index.md` + a migration 007
- `docs/api/workout-store.md`, `docs/api/workout-service.md`, `docs/api/notification-service.md` (novo)
- `docs/telas/active-workout.md`, `home.md`, `login.md` (se o logo entrar)
- `docs/funcionalidades/sessao-treino.md`, `persistencia-local.md`, `persistencia-supabase.md`
- `docs/decisoes/adr-003-notificacoes.md`
- `docs/backlog.md`: marcar os itens entregues
- `docs/diario/2026-12-21.md`
