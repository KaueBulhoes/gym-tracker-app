# Gerar APK Android (Windows + PowerShell)

Guia para gerar, localizar e instalar o APK do Gym Tracker no celular Android.

## Quando usar este guia

- Você quer instalar o app manualmente no seu celular.
- Você quer gerar um APK de release para testes.
- Você recebeu erro no PowerShell ao rodar `gradlew.bat`.

## Pré-requisitos

- Projeto com dependências instaladas (`npm install`).
- Android SDK configurado.
- PowerShell aberto na pasta `android` do projeto.

## 1. Entrar na pasta Android

Na raiz do projeto:

```powershell
cd android
```

## 2. Comando correto no PowerShell

No PowerShell, comandos na pasta atual precisam do prefixo `./` ou `.\`.

Use:

```powershell
.\gradlew.bat assembleRelease
```

Se rodar sem `.\`, você verá erro como:

```text
The term 'gradlew.bat' is not recognized...
Suggestion: type '.\gradlew.bat'
```

## 3. Caso dê erro de path length (Windows)

Em alguns ambientes Windows (especialmente com caminho longo no OneDrive), o build pode falhar com mensagem parecida com:

```text
Filename longer than 260 characters
```

Nesse caso, gere somente a arquitetura do celular (arm64), que resolve para a maioria dos aparelhos Android atuais:

```powershell
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
```

## 4. Onde fica o APK gerado

Após sucesso, o arquivo fica em:

`android/app/build/outputs/apk/release/app-release.apk`

Caminho completo neste projeto:

`C:\Users\kaueb\OneDrive\Documents\PROJETOS\gym-tracker\android\app\build\outputs\apk\release\app-release.apk`

Para abrir a pasta no Explorer:

```powershell
explorer .\app\build\outputs\apk\release\
```

## 5. Instalar no celular

### Opção A: via USB com ADB

Com o celular conectado e depuração USB habilitada:

```powershell
adb install -r .\app\build\outputs\apk\release\app-release.apk
```

### Opção B: manual

- Copie o `app-release.apk` para o celular.
- Abra o arquivo no celular para instalar.
- Se necessário, habilite a permissão de instalar apps de fontes externas.

## Publicar atualização para os usuários

Em vez de enviar o APK para cada pessoa, publique no Supabase Storage. O app avisa sozinho quando abre ([Atualização do App](funcionalidades/atualizacao-app.md)).

### Configuração (uma vez)

1. Rode [008_app_releases_bucket.sql](banco/migrations/008_app_releases_bucket.sql) no SQL Editor do Supabase.
2. Crie `.env.release` na raiz do projeto (já está no `.gitignore`) com a chave secreta do projeto:
   ```
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
   Fica em Supabase → Project Settings → API Keys (`service_role` ou `secret`). **Nunca** coloque essa chave em `src/config.ts` nem em código do app.

### A cada versão

Na raiz do projeto:

```powershell
npm run release:android -- -Notes "Novo catálogo de exercícios"
```

O script:
1. Incrementa `versionCode` e `versionName` em `version.json` (patch por padrão; `-Bump minor` ou `-Bump major` para outros)
2. Roda `assembleRelease` (arm64; `-AllArchitectures` para todas)
3. Envia o APK para `app-releases/android/gym-tracker-<versão>-<code>.apk`
4. Sobrescreve `app-releases/android/latest.json`
5. Se algo falhar, restaura o `version.json`

Depois, **commite o `version.json`**, senão a próxima release tenta reaproveitar o mesmo número (o script detecta e aborta).

### Canal dev (testers)

Na branch `main` o script publica no canal `production`; em qualquer outra (ex.: `development`) publica no canal `dev`, que só os APKs de teste enxergam. Para forçar: `-Channel dev` ou `-Channel production`.

Fluxo para testers:
1. Na `development`: `npm run release:android -- -Notes "o que testar"`
2. Na primeira vez, mande o link do APK (impresso no fim do script) para cada tester instalar
3. Nas próximas releases dev, eles recebem o aviso no app

APKs gerados direto com `gradlew` (sem o script) saem sempre no canal `production`.

Opções úteis:
- `-NotesFile notas.txt`: lê as novidades de um arquivo UTF-8 (melhor para acentos e várias linhas)
- `-Required`: torna a atualização obrigatória para todas as versões anteriores. Use quando mudanças no banco quebrarem versões antigas

## Observação importante sobre assinatura

O build `release` está configurado com a assinatura de debug (`android/app/debug.keystore`, versionada no repo). Para a atualização por cima funcionar, **todos os APKs precisam ser assinados com a mesma chave**. Não troque o keystore sem planejar, porque quem já tem o app teria que desinstalar (perdendo a sessão local) e instalar de novo.

Para Play Store, configure keystore de release e assinatura própria.

## Comandos resumidos

```powershell
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
explorer .\app\build\outputs\apk\release\
adb install -r .\app\build\outputs\apk\release\app-release.apk
```
