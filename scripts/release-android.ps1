<#
.SYNOPSIS
  Gera o APK de release e publica no Supabase Storage (bucket app-releases)
  para que os celulares recebam o aviso de atualização ao abrir o app.

.EXAMPLE
  npm run release:android -- -Notes "Novo catálogo de exercícios"
  npm run release:android -- -Bump minor -NotesFile notas.txt
  npm run release:android -- -Required -Notes "Correção crítica"

.NOTES
  Requer SUPABASE_SERVICE_ROLE_KEY no ambiente ou em .env.release (gitignored).
  Doc: docs/gerar-apk-android.md
#>
param(
  [string]$Notes = '',
  [string]$NotesFile = '',
  [ValidateSet('patch', 'minor', 'major')][string]$Bump = 'patch',
  # Força todos os usuários em versões anteriores a atualizar (modal sem "Agora não").
  [switch]$Required,
  # Gera para todas as arquiteturas (APK maior). Padrão: só arm64-v8a.
  [switch]$AllArchitectures
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$versionFile = Join-Path $root 'version.json'
$configFile = Join-Path $root 'src/config.ts'
$envFile = Join-Path $root '.env.release'
$apkFile = Join-Path $root 'android/app/build/outputs/apk/release/app-release.apk'
$bucket = 'app-releases'
$utf8NoBom = New-Object System.Text.UTF8Encoding $false

function Get-ReleaseSetting([string]$name) {
  $value = [Environment]::GetEnvironmentVariable($name)
  if ($value) { return $value }
  if (Test-Path $envFile) {
    foreach ($line in [IO.File]::ReadAllLines($envFile)) {
      if ($line -match "^\s*$name\s*=\s*(.+?)\s*$") { return $Matches[1].Trim('"', "'") }
    }
  }
  return $null
}

function Write-Utf8File([string]$path, [string]$content) {
  [IO.File]::WriteAllText($path, $content, $utf8NoBom)
}

function Send-StorageFile([string]$localPath, [string]$remotePath, [string]$contentType, [int]$cacheSeconds) {
  $headers = @{ apikey = $serviceKey; 'x-upsert' = 'true'; 'cache-control' = "max-age=$cacheSeconds" }
  # Legacy service_role keys are JWTs; the new sb_secret_ keys go only in the apikey header.
  if ($serviceKey.StartsWith('eyJ')) { $headers['Authorization'] = "Bearer $serviceKey" }
  $uri = "$supabaseUrl/storage/v1/object/$bucket/$remotePath"
  Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType $contentType -InFile $localPath | Out-Null
}

# ---------- Configuração ----------
$serviceKey = Get-ReleaseSetting 'SUPABASE_SERVICE_ROLE_KEY'
if (-not $serviceKey) {
  throw "SUPABASE_SERVICE_ROLE_KEY não encontrada. Crie .env.release na raiz com SUPABASE_SERVICE_ROLE_KEY=... (Supabase > Project Settings > API Keys)."
}

$configText = [IO.File]::ReadAllText($configFile)
if ($configText -notmatch "SUPABASE_URL\s*=\s*['""]([^'""]+)['""]") { throw "SUPABASE_URL não encontrada em src/config.ts" }
$supabaseUrl = $Matches[1].TrimEnd('/')
$publicBase = "$supabaseUrl/storage/v1/object/public/$bucket"

if ($NotesFile) { $Notes = [IO.File]::ReadAllText((Resolve-Path $NotesFile), [Text.Encoding]::UTF8).Trim() }

# ---------- Versão ----------
$originalVersionJson = [IO.File]::ReadAllText($versionFile)
$version = $originalVersionJson | ConvertFrom-Json
$parts = @($version.versionName.Split('.') | ForEach-Object { [int]$_ })
while ($parts.Count -lt 3) { $parts += 0 }
switch ($Bump) {
  'major' { $parts[0]++; $parts[1] = 0; $parts[2] = 0 }
  'minor' { $parts[1]++; $parts[2] = 0 }
  'patch' { $parts[2]++ }
}
$newCode = [int]$version.versionCode + 1
$newName = ($parts[0..2] -join '.')

# Manifesto atual: mantém o minVersionCode e evita publicar versão "para trás".
$currentMin = 0
try {
  $current = Invoke-RestMethod -Uri "$publicBase/android/latest.json?t=$([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())"
  if ($current.minVersionCode) { $currentMin = [int]$current.minVersionCode }
  if ([int]$current.versionCode -ge $newCode) {
    throw "Já existe a versão $($current.versionCode) publicada e o version.json local está em $($version.versionCode). Atualize o version.json (git pull?) antes de publicar."
  }
} catch [System.Net.WebException] {
  Write-Host 'Nenhum latest.json publicado ainda, esta será a primeira release.' -ForegroundColor Yellow
}
$minVersionCode = if ($Required) { $newCode } else { $currentMin }

Write-Host "Publicando $($version.versionName) ($($version.versionCode)) -> $newName ($newCode)" -ForegroundColor Cyan
Write-Utf8File $versionFile "{`n  `"versionCode`": $newCode,`n  `"versionName`": `"$newName`"`n}`n"

try {
  # ---------- Build ----------
  Push-Location (Join-Path $root 'android')
  try {
    $gradleArgs = @('assembleRelease')
    if (-not $AllArchitectures) { $gradleArgs += '-PreactNativeArchitectures=arm64-v8a' }
    & .\gradlew.bat @gradleArgs
    if ($LASTEXITCODE -ne 0) { throw "Build do Gradle falhou (exit $LASTEXITCODE)" }
  } finally {
    Pop-Location
  }

  # ---------- Upload ----------
  $apkName = "gym-tracker-$newName-$newCode.apk"
  $apkMb = [math]::Round((Get-Item $apkFile).Length / 1MB, 1)
  Write-Host "Enviando $apkName ($apkMb MB)..." -ForegroundColor Cyan
  Send-StorageFile $apkFile "android/$apkName" 'application/vnd.android.package-archive' 31536000

  $manifest = [ordered]@{
    versionCode    = $newCode
    versionName    = $newName
    minVersionCode = $minVersionCode
    apkUrl         = "$publicBase/android/$apkName"
    notes          = if ($Notes) { $Notes } else { $null }
    publishedAt    = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
  }
  $manifestFile = Join-Path ([IO.Path]::GetTempPath()) 'gym-tracker-latest.json'
  Write-Utf8File $manifestFile ($manifest | ConvertTo-Json)
  Send-StorageFile $manifestFile 'android/latest.json' 'application/json' 60
  Remove-Item $manifestFile -ErrorAction SilentlyContinue
} catch {
  Write-Utf8File $versionFile $originalVersionJson
  Write-Host 'Falhou, version.json restaurado.' -ForegroundColor Red
  throw
}

Write-Host ''
Write-Host "Versão $newName ($newCode) publicada." -ForegroundColor Green
if ($Required) { Write-Host 'Atualização OBRIGATÓRIA para versões anteriores.' -ForegroundColor Yellow }
Write-Host "APK: $($manifest.apkUrl)"
Write-Host 'Próximo passo: commitar o version.json (git add version.json).'
