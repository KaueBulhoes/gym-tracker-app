# App Update Service

**Arquivo:** `src/services/appUpdateService.ts`
**Data:** 2026-12-21

## Funções

### `fetchLatestRelease(): Promise<AppRelease>`
- **O que faz:** Baixa o manifesto do canal do build (`android/latest.json` em production, `android/dev/latest.json` em dev, via `APP_RELEASE_CHANNEL`) do bucket público [app-releases](../banco/storage-app-releases.md) e valida com `parseReleaseManifest`
- **URL:** `supabase.storage.from('app-releases').getPublicUrl('android/latest.json')` + `?t=<timestamp>` para furar cache de CDN
- **Sem autenticação:** usa `fetch` direto na URL pública, funciona antes do login
- **Erros** (via `mapFetchError`, todos com a mensagem "Não foi possível verificar atualizações", exceto rede):
  - `NETWORK_ERROR`: sem conexão (`TypeError` do fetch)
  - `NOT_FOUND`: manifesto ainda não publicado (HTTP 400/404)
  - `VALIDATION_ERROR`: JSON fora do formato esperado
  - `UNKNOWN`: outros status HTTP
- **Usada em:** [appUpdateStore](app-update-store.md)

## Funcionalidade

- [Atualização do App](../funcionalidades/atualizacao-app.md)
