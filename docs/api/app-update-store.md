# App Update Store

**Arquivo:** `src/stores/appUpdateStore.ts`
**Data:** 2026-12-21

## Estado

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `release` | `AppRelease \| null` | Último manifesto lido com sucesso |
| `status` | `'none' \| 'optional' \| 'required'` | Comparação de `release` com `APP_VERSION_CODE` |
| `dismissedVersionCode` | `number \| null` | Versão em que o usuário tocou "Agora não" |
| `lastCheckedAt` | `number \| null` | Timestamp da última checagem (sucesso ou falha) |
| `isChecking` | `boolean` | Evita checagens simultâneas |

## Actions

### `checkForUpdate(options?: { force?: boolean }): Promise<void>`
- **O que faz:** Chama [appUpdateService.fetchLatestRelease](app-update-service.md) e atualiza `release`/`status`
- **Throttle:** ignora chamadas a menos de 15 min da anterior, exceto com `force: true` (usado no launch)
- **Erros:** engolidos em silêncio. O resultado anterior é mantido, então uma atualização obrigatória continua valendo offline
- **Usada em:** `useAppUpdateCheck` (launch + `AppState` → `active`)

### `dismiss(): void`
- **O que faz:** Guarda `release.versionCode` em `dismissedVersionCode`. Só tem efeito em atualização **opcional**
- **Usada em:** `AppUpdateModal` ("Agora não", toque fora, botão voltar)

## Persistência

Nenhuma. O estado vive só em memória: ao reabrir o app, o aviso de uma versão adiada volta a aparecer.

## Funcionalidade

- [Atualização do App](../funcionalidades/atualizacao-app.md)
