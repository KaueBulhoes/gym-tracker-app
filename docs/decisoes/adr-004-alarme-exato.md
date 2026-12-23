# ADR-004: Alarme exato com `USE_EXACT_ALARM`

**Data:** 2026-12-23
**Status:** Aceito (com ressalva para a Play Store)

## Contexto

No teste na academia de 2026-12-23, num Samsung Galaxy M55 (One UI, Android 14+), o celular vibrou no fim do descanso com o app aberto e com o app em segundo plano e a tela ligada, mas **não vibrou com a tela bloqueada no bolso**.

O aviso de fim do descanso é uma trigger notification do notifee agendada no AlarmManager ([ADR-003](adr-003-notificacoes.md)). O tipo do alarme depende da permissão de alarme exato:
- com `SCHEDULE_EXACT_ALARM` concedida: `SET_EXACT_AND_ALLOW_WHILE_IDLE`, que dispara na hora mesmo em Doze;
- sem ela: `SET_AND_ALLOW_WHILE_IDLE`, inexato. Em Doze (tela desligada e celular parado), o sistema adia esses alarmes em vários minutos (no máximo um a cada ~9 min por app).

No Android 14+, o `SCHEDULE_EXACT_ALARM` vem **negado por padrão** em instalações novas, e o pedido do app (`promptExactAlarmPermissionOnce`) aparece uma única vez. O sintoma bate com o alarme inexato: com a tela ligada ele dispara quase na hora; bloqueado no bolso, atrasa até depois do fim do descanso.

## Decisão

Declarar `android.permission.USE_EXACT_ALARM` no `AndroidManifest.xml`, mantendo `SCHEDULE_EXACT_ALARM` para Android 12/12L (API 31–32), onde o `USE_EXACT_ALARM` não existe.

- O `USE_EXACT_ALARM` é concedido automaticamente na instalação no Android 13+ e o usuário não consegue revogá-lo. `canScheduleExactAlarms()` passa a ser `true`, e o app usa o alarme exato sem pedir nada.
- A notificação também ganhou `category: ALARM`, `importance: HIGH` e `lightUpScreen: true` (sem mudar o canal).
- Uma checagem de saúde no primeiro descanso de cada treino avisa quando notificação, canal, alarme exato ou otimização de bateria podem impedir o aviso.

## Alternativas consideradas

- **Só insistir no `SCHEDULE_EXACT_ALARM`:** depende do usuário entrar em "Alarmes e lembretes". Já falhou uma vez.
- **Foreground service durante o descanso:** mantém o JS vivo e vibra pelo `Vibration`, mas exige notificação permanente, tipo de serviço declarado no Android 14+ e mais código nativo. Fora do escopo; só se o alarme exato não resolver (decisão do usuário).
- **`fullScreenAction`:** acenderia a tela abrindo o app sobre o bloqueio. Intrusivo no bolso e depende de `USE_FULL_SCREEN_INTENT`, também restrita no Android 14+.

## Ressalva: Play Store

A política do Google Play restringe o `USE_EXACT_ALARM` a apps cuja função principal é alarme, timer ou calendário. Um timer de descanso entre séries é defensável, mas pode ser recusado na revisão. **Em 2026-12-23, o app é distribuído por APK próprio** (atualização in-app, [atualizacao-app](../funcionalidades/atualizacao-app.md)), então não há bloqueio. Se o app for publicado na Play Store:
1. declarar o uso no formulário de permissões da Play Console, ou
2. remover o `USE_EXACT_ALARM` e voltar a depender do `SCHEDULE_EXACT_ALARM` + aviso de saúde (que já leva o usuário para "Alarmes e lembretes").

## Consequências

- No Android 13+ o aviso de fim do descanso dispara na hora também com a tela bloqueada, sem depender de permissão manual.
- Fabricantes com gerenciamento agressivo de bateria (Samsung "Apps em suspensão profunda", Xiaomi, Motorola) ainda podem bloquear o app. A checagem de saúde sugere deixar a bateria "Sem restrições".
- Validação final só no aparelho (roteiro no diário de 2026-12-23).
