# Atualização do App (in-app, via APK)

**Status:** Implementada (requer rodar a migration 008 e publicar a primeira release)
**Data:** 2026-12-21

## O que faz

Distribui versões novas do app Android sem precisar enviar o APK para cada pessoa. Ao abrir o app (e ao voltar para ele, no máximo a cada 15 min), o app lê o manifesto `latest.json` no Supabase Storage. Se existir versão mais nova que a instalada, aparece um modal:

- **Atualização opcional:** "Nova versão disponível", com os botões "Agora não" e "Atualizar". "Agora não" esconde o aviso dessa versão até o app ser fechado e reaberto.
- **Atualização obrigatória** (versão instalada abaixo de `minVersionCode`): sem "Agora não" e sem fechar pelo botão voltar.

"Atualizar" abre a URL do APK no navegador. O usuário baixa e instala por cima, e os dados são mantidos (estão no Supabase e no AsyncStorage do app).

Só roda no Android. Falhas de rede são ignoradas em silêncio e nunca bloqueiam o uso do app.

## Canais (production e dev)

Cada APK carrega o canal com que foi gerado (`release-channel.json`, embutido no bundle) e só lê o manifesto desse canal:

| Canal | Manifesto | Quem recebe |
|-------|-----------|-------------|
| `production` | `android/latest.json` | Usuários normais |
| `dev` | `android/dev/latest.json` | Você e testers. O modal mostra "(dev)" ao lado da versão |

O arquivo versionado fica sempre como `production`. O script de release grava o canal só durante o build e restaura o valor depois. Por padrão o canal sai da branch atual: `main` publica em `production` e qualquer outra branch em `dev`. Dá para forçar com `-Channel`.

Para alguém migrar de canal, basta instalar manualmente um APK do outro canal uma vez.

## Composição

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Config | `version.json` | Fonte única de `versionCode`/`versionName`, lida pelo Gradle e pelo JS |
| Config | `release-channel.json` | Canal do build (`production` versionado; `dev` só durante o release) |
| Build | `android/app/build.gradle` | Lê `version.json` com `JsonSlurper` |
| Constante | `src/constants/appVersion.ts` | `APP_VERSION_CODE`, `APP_VERSION_NAME` |
| Types | `src/types/appUpdate.ts` | `AppRelease`, `UpdateStatus` |
| Util | `src/utils/appUpdate.ts` | `parseReleaseManifest` (validação) e `resolveUpdateStatus` |
| Util | `src/utils/errorMapper.ts` | `mapFetchError` para `fetch()` fora do client Supabase |
| Service | [appUpdateService](../api/app-update-service.md) | Busca o manifesto público |
| Store | [appUpdateStore](../api/app-update-store.md) | Resultado da checagem, throttle e "Agora não" |
| Hook | `src/hooks/useAppUpdateCheck.ts` | Checa no launch e ao voltar para foreground |
| Componente | `src/components/AppUpdateModal/` | Modal montado em `App.tsx` dentro do `NavigationContainer` |
| Script | `scripts/release-android.ps1` | Build + upload do APK + manifesto (`npm run release:android`) |
| Testes | `__tests__/appUpdate.test.ts` | Validação do manifesto e cálculo do status |

## Storage

Bucket público [app-releases](../banco/storage-app-releases.md) (migration 008). Não há persistência local nova: o "Agora não" fica só em memória.

## Como publicar uma versão

Ver [Gerar APK Android → Publicar atualização](../gerar-apk-android.md#publicar-atualização-para-os-usuários).

## Limitações

- A primeira versão com este recurso precisa ser instalada manualmente uma última vez. Versões antigas não sabem checar.
- Na primeira instalação via navegador, o Android pede para permitir "instalar apps desconhecidos" para o navegador.
- Todos os builds precisam ser assinados com a mesma chave (hoje `android/app/debug.keystore`, versionada no repo). Se a chave mudar, o Android recusa instalar por cima e o usuário precisa desinstalar.

## Correção 2026-12-29 — rolar as novidades

- Bug: com notas longas, não dava para rolar a lista de novidades do modal.
- Causa provável: o card tinha `onStartShouldSetResponder={() => true}` dentro de um overlay `Pressable` (para o toque no card não fechar o modal), disputando o toque com o `ScrollView` das notas.
- Correção: o overlay virou `View` e o toque fora do card é um `Backdrop` (`Pressable` absoluto) **irmão** do card, atrás dele. Nada no card intercepta o toque. O `NotesScroll` tem `nestedScrollEnabled`, `persistentScrollbar` (barra visível no Android) e `max-height: 220px`; o card tem `max-height: 100%`.
- Atualização obrigatória: o `Backdrop` fica desabilitado (não fecha).
