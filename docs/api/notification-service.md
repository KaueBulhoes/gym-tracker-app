# Notification Service

**Arquivos:** `src/services/notificationService.ts`, `src/services/restNotificationPress.ts`
**Lib:** `@notifee/react-native` 9.1.8 (ver [ADR-003](../decisoes/adr-003-notificacoes.md))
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
- `SET_EXACT_AND_ALLOW_WHILE_IDLE` quando `getNotificationSettings().android.alarm === ENABLED` (permissão `SCHEDULE_EXACT_ALARM` concedida);
- senão, `SET_AND_ALLOW_WHILE_IDLE` (inexato, mas dispara em Doze). No Android 14+ a permissão de alarme exato vem **negada por padrão** e o usuário pode liberar em *Configurações → Apps → Gym Tracker → Alarmes e lembretes*.

## Quem chama

| Origem | Arquivo | Quando |
|--------|---------|--------|
| Sincronização com o store | `src/services/restNotificationSync.ts` | Observa `activeWorkout.rest`: `endsAt` novo agenda e `rest` virando `null` cancela. Cobre iniciar descanso, pular, fim do descanso, finalizar, zerar, trocar de dia, logout e hidratação. Iniciado em `App.tsx` |
| Hook do descanso | `src/hooks/useRestTimer.ts` | `cancelRestEndAlert` a 1,5s do fim com o app em primeiro plano; vibra no fim |
| Navegação | `src/hooks/useRestNotificationNavigation.ts` | Usa `onRestNotificationPress` e o `navigationRef` (`src/navigation/navigationRef.ts`) para abrir `ActiveWorkout` |

## Lógica pura (testada)

`src/utils/restAlert.ts` (`__tests__/restAlert.test.ts`):
- `getRestAlertStep(endsAtMs, now)`: `running` → `preempt` (≤1,5s) → `finishedNow` (até 3s depois do fim, vibra) → `finishedLate` (o app estava fora, a notificação já avisou, então não vibra).
- `getRestNotificationChange(prev, next)`: `schedule` / `cancel` / `none`. Minimizar não reagenda.
- `shouldScheduleRestEnd(endsAtMs, now)`.

## Permissões Android

Declaradas em `AndroidManifest.xml`: `VIBRATE`, `POST_NOTIFICATIONS` e `SCHEDULE_EXACT_ALARM`. O manifest do notifee também traz por merge `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED`, `FOREGROUND_SERVICE` e outras (não usamos serviço em primeiro plano).
