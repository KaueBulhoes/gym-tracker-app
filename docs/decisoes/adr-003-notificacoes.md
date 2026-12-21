# ADR-003: Notificações locais com notifee

**Data:** 2026-12-21
**Status:** Aceito (com risco de manutenção, ver abaixo)

## Contexto

No teste na academia (2026-12-21), o fim do descanso passava despercebido com o celular no bolso ou com a tela desligada. O timer já era calculado por timestamp (Fase 1), mas faltava um **aviso** fora do app: notificação com som e vibração, mesmo em Doze.

O RN puro só oferece `Vibration` (funciona com o JS rodando, ou seja, com o app em primeiro plano). Agendar uma notificação para um horário exato exige código nativo (AlarmManager no Android, `UNUserNotificationCenter` no iOS).

## Decisão

Usar **`@notifee/react-native` 9.1.8**, aprovado pelo usuário em 2026-12-21, encapsulado em `src/services/notificationService.ts`:
- trigger notification por timestamp com `alarmManager` (dispara em Doze);
- notificação contínua com cronômetro regressivo nativo (`showChronometer`), sem depender do JS;
- canais Android, pedido de permissão (`POST_NOTIFICATIONS`) e eventos de toque numa API só, para Android e iOS.

Com o app aberto, a vibração vem da API `Vibration` do RN, e a trigger é cancelada 1,5s antes do fim para não vibrar duas vezes.

## Verificação de compatibilidade (2026-12-21)

- `npm view`: 9.1.8 é a última versão (publicada em 2024-12-20); `peerDependencies: { "react-native": "*" }`.
- O repositório `invertase/notifee` foi **arquivado em 2026-04-07**. O README diz que a lib não é mais mantida e recomenda `expo-notifications` ou o fork `react-native-notify-kit`.
- Não é TurboModule: no RN 0.84 (só New Architecture) ela roda pela **camada de interop** do bridgeless, que o RN mantém "for the foreseeable future".
- Conferido no código: todas as classes Android que o notifee 9.1.8 importa (`ReactContextBaseJavaModule`, `ReactInstanceManager`, `ReactNativeHost`, `HeadlessJsTask*`, `PermissionAwareActivity`, `DeviceEventManagerModule` etc.) e o `onCatalystInstanceDestroy` que ele sobrescreve ainda existem no `react-native` 0.84.1. Ou seja, deve compilar.
- O que usamos roda quase todo no nativo (AlarmManager + canal + cronômetro). A parte mais frágil sob bridgeless é o headless JS de eventos em segundo plano, e para ela só registramos um handler leve.
- Instalação: `npm install @notifee/react-native` sem `--force` nem `--legacy-peer-deps`. A versão está **fixa em `9.1.8`** no `package.json` (sem `^`), porque o pacote está arquivado.

**Não houve build nativo nesta verificação.** A confirmação final é o rebuild Android/iOS no aparelho.

## Alternativas consideradas

| Opção | Por que não agora |
|-------|-------------------|
| Só `Vibration` do RN | Não funciona com a tela desligada nem com o JS suspenso |
| `react-native-notify-kit` (fork do notifee, TurboModule, alvo RN 0.84) | É mantido e tem a mesma API (troca de pacote). Não foi aprovado: fica como plano B |
| `expo-notifications` | Puxa `expo-modules-core`, e o projeto é RN CLI sem Expo (CLAUDE.md) |
| `react-native-push-notification` | Abandonada há mais tempo e sem cronômetro na notificação |
| Módulo nativo próprio | Custo alto para Android + iOS |

## Consequências

- Exige rebuild nativo (Gradle) e `pod install` no iOS.
- Risco: a lib está arquivada. Se o build ou o runtime falhar no RN 0.84 (ou numa versão futura), trocar por `react-native-notify-kit`. Como tudo passa por `notificationService.ts`/`restNotificationPress.ts`, a troca é localizada. **Pedir aprovação antes**, por ser outra dependência.
- Notificações são best-effort: sem permissão, o app segue só com a vibração em primeiro plano.
