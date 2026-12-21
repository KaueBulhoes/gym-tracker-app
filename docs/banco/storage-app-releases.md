# Storage: app-releases

**Tipo:** bucket do Supabase Storage (não é tabela)
**Migration:** [008_app_releases_bucket.sql](migrations/008_app_releases_bucket.sql)
**Data:** 2026-12-21
**Status:** Documentado, migration 008 pendente de execução

## Para que serve

Hospeda os APKs Android e o manifesto `latest.json` usados pela [atualização in-app](../funcionalidades/atualizacao-app.md). O app lê o manifesto ao abrir e, se houver versão nova, oferece o download do APK.

## Configuração

| Campo | Valor |
|-------|-------|
| `id` / `name` | `app-releases` |
| `public` | `true` (leitura pela URL pública, sem login) |
| `allowed_mime_types` | `application/vnd.android.package-archive`, `application/json` |
| Limite de tamanho | o global do projeto (50 MB no plano Free; o APK arm64 tem cerca de 29 MB) |

## Estrutura de arquivos

```
app-releases/
└── android/
    ├── latest.json                        # canal production (sobrescrito a cada release)
    ├── gym-tracker-<versionName>-<versionCode>.apk
    └── dev/                               # canal dev/testers (desde 2026-12-21)
        ├── latest.json
        └── gym-tracker-<versionName>-<versionCode>.apk
```

O canal production ficou na raiz de `android/` para que APKs gerados antes da existência de canais continuem encontrando o manifesto.

### `android/latest.json`

```json
{
  "versionCode": 3,
  "versionName": "1.0.2",
  "minVersionCode": 2,
  "apkUrl": "https://<projeto>.supabase.co/storage/v1/object/public/app-releases/android/gym-tracker-1.0.2-3.apk",
  "notes": "Novo catálogo de exercícios",
  "publishedAt": "2026-12-21T15:00:00Z"
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `versionCode` | `number` | Inteiro crescente, igual ao `versionCode` do APK |
| `versionName` | `string` | Versão exibida ao usuário |
| `minVersionCode` | `number` | Versões instaladas abaixo disso recebem atualização **obrigatória** (modal sem "Agora não") |
| `apkUrl` | `string` | URL pública do APK |
| `notes` | `string \| null` | Novidades exibidas no modal |
| `publishedAt` | `string \| null` | Data ISO da publicação |

## Segurança

- Nenhuma policy de escrita: usuários do app (anon/authenticated) **não** conseguem subir nem sobrescrever arquivos.
- O upload é feito só pelo [script de release](../gerar-apk-android.md#publicar-atualização-para-os-usuários), com a `service_role` key lida de `.env.release` (gitignored). Essa chave nunca vai para o app.

## Integração com o código

- [appUpdateService](../api/app-update-service.md) lê `android/latest.json`
- [appUpdateStore](../api/app-update-store.md) decide se o modal aparece
