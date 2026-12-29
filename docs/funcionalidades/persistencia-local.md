# Persistência Local

**Status:** Implementada
**Data:** 2026-04-27

## O que faz

O app usa persistência local no dispositivo para manter sessão de autenticação, estado de treino em andamento e preferências do usuário entre reinicializações do aplicativo.

## Composição

| Camada  | Arquivo                      | Descrição                                                                                                    |
| ------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Service | `src/services/supabase.ts`   | Configura `auth.storage` com AsyncStorage e `persistSession: true` para manter sessão/token do Supabase Auth |
| Store   | `src/stores/workoutStore.ts` | Persiste treino ativo (`@gymtracker:active-workout`) para recuperar sessão em andamento                      |
| Store   | `src/stores/themeStore.ts`   | Persiste modo de tema (`@gymtracker:theme-mode`)                                                             |
| Store   | `src/stores/keepAwakeStore.ts` | Persiste preferência "manter tela ativa" (`@gymtracker:keep-awake`)                                        |
| Service | `src/services/exactAlarmPrompt.ts` | Marca que o aviso de alarme exato já foi mostrado (`@gymtracker:exact-alarm-prompted`) |
| Service | `src/services/restAlertNoticeStorage.ts` | Marca que o aviso de otimização de bateria do descanso foi dispensado (`@gymtracker:rest-battery-notice-dismissed`, 2026-12-23) |
| Hook    | `src/hooks/useHomeStats.ts`  | Persiste seleção de cards de estatísticas da Home (`@gym_tracker/home_stats`)                                |
| Hook    | `src/hooks/useWorkloadChartPrefs.ts` | Persiste exercício e período do gráfico de Evolução de Carga (`@gym_tracker/workload_chart`)         |

## Chaves locais utilizadas

- `@gymtracker:active-workout` — estado do treino ativo (timestamps de tempo, descanso, séries concluídas e cargas)
- `@gymtracker:theme-mode` — preferência de tema (`dark` ou `light`)
- `@gymtracker:keep-awake` — preferência de manter a tela ativa (`'1'` ou `'0'`)
- `@gymtracker:rest-battery-notice-dismissed` — `'1'` depois que o usuário fechou com "X" o aviso "deixe o uso de bateria do app Sem restrições" no modal de descanso (2026-12-23, B2). Vale até reinstalar o app. Leitura e escrita com try/catch: falha de storage só faz o aviso voltar
- `@gymtracker:exact-alarm-prompted` — `'1'` depois que o aviso de "Alarmes e lembretes" foi mostrado uma vez (2026-12-21, ver [notificationService](../api/notification-service.md#aviso-alarmes-e-lembretes-2026-12-21))
- `@gym_tracker/home_stats` — cards de métricas escolhidos na Home
- `@gym_tracker/workload_chart` — exercício e período (30/60/90d) do gráfico de Evolução de Carga

## Comportamento

1. **Startup:** stores/hooks hidratam estado local salvo em AsyncStorage.
2. **Durante uso:** alterações relevantes atualizam o estado local imediatamente.
3. **Sign out/reset:** estados locais relacionados são limpos quando aplicável.

## Treino ativo: formato e migração (2026-12-21)

O treino ativo deixou de gravar o contador `elapsedSeconds` a cada 5s. Agora grava apenas quando algo muda (início, pausa, retomada, série, carga, descanso), com:

- `accumulatedSeconds` + `resumedAt` — o tempo é recalculado a partir do relógio do sistema
- `rest: { endsAt, totalSeconds } | null` — descanso em andamento

Na hidratação, `normalizeStoredActiveWorkout` (`src/utils/workoutTimer.ts`) converte o formato antigo (`accumulatedSeconds = elapsedSeconds`; `resumedAt = agora` se não pausado), descarta descanso já expirado, preserva campos desconhecidos e regrava no formato novo. Nenhum treino em andamento é perdido. Ver [workoutStore](../api/workout-store.md).

## Limites

- Não substitui persistência de dados de negócio no Supabase.
- Focado em continuidade de UX (sessão, preferências e fluxo de treino em andamento).

## Atualização 2026-12-21 — cronômetro por exercício

O objeto salvo em `@gymtracker:active-workout` ganhou dois campos **opcionais**:
- `exerciseTimers: Record<groupId, { groupId, accumulatedSeconds, resumedAt }>` — cronômetros dos exercícios em andamento, calculados por timestamp (continuam contando com o app em segundo plano ou fechado, exceto com o treino pausado).
- `exerciseTimer` — formato legado de um cronômetro só; migrado para `exerciseTimers` na leitura (`readExerciseTimers`), sem perder o tempo.
- `exerciseDurations: Record<exerciseId, number>` — tempos já registrados.

Treinos salvos antes dessa versão não têm os campos e carregam normalmente (tratados como `null` / `{}`). Os campos são gravados pela action `updateExerciseTiming`.

## Atualização 2026-12-21 — descanso minimizado (Lote B)

O `rest` salvo em `@gymtracker:active-workout` ganhou o campo `minimized: boolean` (F2): o descanso está recolhido na caixinha do header.
- Gravado por `setActiveRestMinimized`. Todo descanso novo começa com `minimized: false`.
- Na hidratação, `normalizeStoredActiveWorkout` → `parseRest` usa `minimized === true`. Payloads antigos, sem o campo, carregam como `false` (o modal reabre). Descanso expirado continua sendo descartado.
- As notificações agendadas (F3) **não** são guardadas no AsyncStorage: ficam no sistema (AlarmManager / notification center). Ao reabrir o app com descanso em andamento, a hidratação muda `rest` e o `restNotificationSync` reagenda a mesma notificação (com o mesmo id, então não duplica).

## Atualização 2026-12-23 — observação do exercício (F2)

Cada `ExerciseWeight` salvo em `@gymtracker:active-workout` (`exerciseWeights[exerciseId]`) tem o campo **opcional** `note?: string`: a observação do exercício (com trim; omitida quando vazia).
- Gravado pela action `setActiveExerciseWeight(..., note)` a cada "Salvar" do modal de carga, e no pré-preenchimento a partir da última sessão do mesmo plano + dia.
- **Migração do formato antigo:** na primeira versão (mesmo dia) o campo era `notes?: string[]` (uma por série). Na hidratação, `normalizeStoredActiveWorkout` passa `exerciseWeights` por `migrateStoredWeights` (`src/utils/exerciseNote.ts`): `note = notes.map(trim).filter(Boolean).join('\n')` e `notes` é removido. Se `note` já existe, é mantido (com trim). O formato migrado é regravado no AsyncStorage logo depois.
- Payloads sem nenhum dos dois campos carregam normalmente (sem observação).

## Atualização 2026-12-23 — exercício ativo (F3/F4)

O objeto salvo em `@gymtracker:active-workout` ganhou o campo `activeGroupId: string | null`: o grupo (accordion) cujo play foi apertado.
- Gravado pela action `updateExerciseTiming` (play, troca de exercício, conclusão, B3) e por `finishActiveExercise` / `resetActiveExercise` (rodapé, F4). Treino novo começa com `null`.
- **Migração:** na hidratação, `normalizeStoredActiveWorkout` grava `activeGroupId = null` quando o campo falta ou não é string. Nenhum dado é perdido: os cronômetros antigos (que podiam correr vários ao mesmo tempo) são pausados com o tempo acumulado assim que a tela de treino abre (`useExerciseTimer` sincroniza "só o ativo corre") e o usuário retoma com o play.
- `exerciseTimers` continua igual no formato, mas desde 2026-12-23 só o cronômetro do `activeGroupId` tem `resumedAt` preenchido; os outros ficam pausados.
- "Zerar exercício" (F4) apaga `completedSets` do grupo, o cronômetro e o tempo registrado dele, mas **mantém** `exerciseWeights` (cargas e observação), que são dados inseridos pelo usuário.

## 2026-12-29 — séries e descanso da sessão

- `activeWorkout.exerciseWeights[id]` pode trazer `setReps?: string[]` (séries adicionadas/excluídas) e `rests?: string[]` (descanso por série), gravados pelo modal de edição. Payloads antigos sem esses campos carregam normalmente (o exercício segue o plano). `completedSets` é remapeado ao salvar o modal quando séries são excluídas.
