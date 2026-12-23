# Notification Service

**Arquivos:** `src/services/notificationService.ts` (API), `src/services/notificationSetup.ts` (canais, permissão, tipo de alarme), `src/services/restNotificationPress.ts` (toques), `src/services/exactAlarmPrompt.ts` (aviso de alarme exato), `src/services/restNotificationSync.ts` (sincronização com o store)
**Lib:** `@notifee/react-native` 9.1.8, versão **fixa** no `package.json` (sem `^`), porque o pacote está arquivado (ver [ADR-003](../decisoes/adr-003-notificacoes.md))
**Data:** 2026-12-21

## O que faz

Encapsula as notificações locais do **descanso entre séries** (F3):

- Uma **trigger notification** em `rest.endsAt` ("Descanso finalizado!", "Bora pra próxima série 💪"), com som e vibração, no canal `rest-end-v1` ("Descanso", importância alta).
- No Android, uma **notificação contínua** com contagem regressiva (`showChronometer`, `chronometerDirection: 'down'`) no canal `rest-countdown-v1` ("Descanso em andamento", importância baixa, sem som). Ela some sozinha no fim do descanso (`timeoutAfter`).
- Tocar em qualquer uma das duas abre o app na `ActiveWorkoutScreen`.

Tudo é **best-effort**: os erros nativos são engolidos. Sem permissão ou sem o módulo nativo, o app continua funcionando só com a vibração em primeiro plano (`Vibration` do RN, em `useRestTimer`). Não há Supabase envolvido, então não se aplica `mapDatabaseError`.

## API

| Função | Descrição |
|--------|-----------|
| `scheduleRestNotifications({ endsAtMs })` | Cancela as anteriores, pede permissão (só uma vez por execução do app), agenda a trigger e mostra a contagem. Ignora descanso que termina em menos de 1,5s |
| `cancelRestNotifications()` | Cancela a trigger e a contagem (exibidas ou agendadas) |
| `cancelRestEndAlert()` | Cancela só a trigger. Usada pelo app aberto perto do fim, para não vibrar duas vezes |
| `registerBackgroundHandler()` | Registra `notifee.onBackgroundEvent`. Chamado em `index.js`, antes do `registerComponent` |
| `onRestNotificationPress(listener)` | Avisa quando o usuário toca numa notificação de descanso (primeiro plano, segundo plano ou cold start via `getInitialNotification`). Retorna o unsubscribe |

## Alarme exato

A trigger usa `alarmManager.type`:
- `SET_EXACT_AND_ALLOW_WHILE_IDLE` quando `getNotificationSettings().android.alarm` é `ENABLED` (permissão `SCHEDULE_EXACT_ALARM` concedida) ou `NOT_SUPPORTED` (Android < 12, onde o alarme exato não exige permissão);
- `SET_AND_ALLOW_WHILE_IDLE` quando é `DISABLED` (inexato: dispara em Doze, mas pode atrasar minutos). No Android 14+ a permissão de alarme exato vem **negada por padrão**.

A decisão está em `resolveAlarmMode` (`src/utils/restAlert.ts`, testada).

### Aviso "Alarmes e lembretes" (2026-12-21)

No primeiro descanso com o alarme exato negado, `promptExactAlarmPermissionOnce` (`src/services/exactAlarmPrompt.ts`) mostra **uma única vez** um `Alert` nativo:
- Título "Aviso do descanso na hora certa", explicando que sem "Alarmes e lembretes" o aviso pode atrasar alguns minutos.
- Botões [Agora não] e [Abrir configurações]. Este chama `notifee.openAlarmPermissionSettings()`.
- O fato de já ter mostrado fica na chave AsyncStorage `@gymtracker:exact-alarm-prompted` (`'1'`). É uma conveniência do aparelho; a chave é gravada antes de mostrar, então o aviso não se repete nem se o app for fechado com o diálogo aberto.
- Escolhi `Alert` em vez de `ConfirmModal` porque o aviso nasce num service, fora da árvore de componentes, e aparece por cima do modal de descanso.

## Serialização (2026-12-21)

`scheduleRestNotifications`, `cancelRestNotifications` e `cancelRestEndAlert` passam por uma fila `createLatestOnlyQueue` (`src/utils/latestOnlyQueue.ts`, testada):
- As operações rodam uma de cada vez, na ordem.
- Cada chamada abre uma nova "geração". Uma tarefa que ainda não começou é descartada se chegou outra mais nova, e o schedule confere `isCurrent()` depois de cada `await` (cancelar as anteriores, permissão, canais, tipo de alarme) antes de criar qualquer notificação.
- Assim, um schedule lento (por exemplo, esperando o diálogo de permissão) não consegue sobrescrever um cancel ou um schedule mais novo, e não sobra notificação órfã.

## Quem chama

| Origem | Arquivo | Quando |
|--------|---------|--------|
| Sincronização com o store | `src/services/restNotificationSync.ts` | Observa `activeWorkout.rest`: `endsAt` novo agenda e `rest` virando `null` cancela. Cobre iniciar descanso, pular, fim do descanso, finalizar, zerar, trocar de dia, logout e hidratação. Iniciado em `App.tsx` |
| Hook do descanso | `src/hooks/useRestTimer.ts` | `cancelRestEndAlert` a 1,5s do fim com o app em primeiro plano; vibra no fim |
| Navegação | `src/hooks/useRestNotificationNavigation.ts` | Usa `onRestNotificationPress` e o `navigationRef` (`src/navigation/navigationRef.ts`) para abrir `ActiveWorkout`. Só consome o toque depois que `isActiveWorkoutHydrated` é `true` e o `NavigationContainer` chamou `onReady` (`notifyNavigationReady`), para o cold start não parar na Home |

## Lógica pura (testada)

`src/utils/restAlert.ts` (`__tests__/restAlert.test.ts`):
- `getRestAlertStep(endsAtMs, now)`: `running` → `preempt` (≤1,5s) → `finishedNow` (até 3s depois do fim) → `finishedLate` (o app estava fora, a notificação já avisou).
- `shouldVibrateOnRestEnd(step, isForeground, wasPreempted)`: só vibra em `finishedNow`, em primeiro plano **e** se o próprio app cancelou a trigger daquele `endsAt` (`preemptedEndsAt`). Evita vibrar duas vezes.
- `resolveAlarmMode(setting)`: exato ou inexato, e se deve mostrar o aviso.
- `getRestNotificationChange(prev, next)`: `schedule` / `cancel` / `none`. Minimizar não reagenda.
- `shouldScheduleRestEnd(endsAtMs, now)`.

## Permissões Android

Declaradas em `AndroidManifest.xml`: `VIBRATE`, `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM` (Android 12/12L) e, desde 2026-12-23, `USE_EXACT_ALARM` (concedida automaticamente no Android 13+, ver [ADR-004](../decisoes/adr-004-alarme-exato.md)). O manifest do notifee também traz por merge `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED`, `FOREGROUND_SERVICE` e outras (não usamos serviço em primeiro plano).

## Atualização 2026-12-23 — vibrar com a tela bloqueada (B2)

- **Causa provável:** no Android 14+ o `SCHEDULE_EXACT_ALARM` vem negado por padrão. Sem ele, `pickAlarmType` usa `SET_AND_ALLOW_WHILE_IDLE` (inexato). Com o celular bloqueado e parado no bolso (Doze), esse alarme é adiado em vários minutos, e o aviso "não vibra". Com a tela ligada o alarme inexato dispara quase na hora, por isso funcionava em segundo plano com a tela ligada.
- **Correção:** `USE_EXACT_ALARM` no manifest. No Android 13+ `canScheduleExactAlarms()` passa a ser `true`, `settings.android.alarm` fica `ENABLED` e o alarme vira `SET_EXACT_AND_ALLOW_WHILE_IDLE` (dispara na hora em Doze).
- **Notificação de fim do descanso:** `category: AndroidCategory.ALARM` (passa pelo "Não perturbe" quando alarmes são permitidos), `importance: HIGH`, `lightUpScreen: true` (acende a tela; `WAKE_LOCK` vem do manifest do notifee) e `loopSound: false`. Configurações por notificação: o canal `rest-end-v1` não mudou, então não foi preciso criar um `v2`. `fullScreenAction` **não** foi usado: abriria o app por cima da tela de bloqueio no bolso e, no Android 14+, depende da permissão `USE_FULL_SCREEN_INTENT`.
- **Checagem de saúde** (`src/services/restAlertHealth.ts` + `src/utils/restAlertHealth.ts`, testada): no primeiro descanso de cada treino, `checkRestAlertHealth()` lê permissão de notificação, canal bloqueado (`isChannelBlocked`), alarme exato e otimização de bateria (`isBatteryOptimizationEnabled`). `resolveRestAlertIssue` devolve o problema mais grave (`notifications` → `channel` → `exactAlarm` → `battery`) ou `null`. O `RestTimerModal` mostra um aviso curto (`RestAlertNotice`) com "Ajustar", que abre `openNotificationSettings` / `openNotificationSettings(canal)` / `openAlarmPermissionSettings` / `openBatteryOptimizationSettings`, e um "X". Regras (revistas em 2026-12-23): notificação, canal e alarme exato voltam a cada treino, e o "X" ou o "Ajustar" os escondem até o fim do treino (`useRestAlertHealth`, memória por `activeWorkout.startedAt`). A otimização de bateria vem ligada por padrão na maioria dos celulares, então o "X" nesse aviso é **permanente** (até reinstalar), gravado em `@gymtracker:rest-battery-notice-dismissed` (`restAlertNoticeStorage.ts`, ver [persistência local](../funcionalidades/persistencia-local.md)). "Ajustar" no aviso de bateria esconde até o fim do treino; se a otimização continuar ligada, o aviso volta no próximo treino.
- `ensurePermission` agora reaproveita o pedido em andamento: a checagem de saúde espera o mesmo diálogo de permissão do primeiro descanso, em vez de concluir "negado" enquanto ele está aberto.
- Regra de vibrar uma vez só com o app aberto (preempt a 1,5s) não mudou.
