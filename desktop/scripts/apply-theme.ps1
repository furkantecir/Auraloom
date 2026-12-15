<#
.SYNOPSIS
  Spotify Desktop icin coklu tema motorunu (Vinyl + Cupid) ve Custom App'leri (vinyl-home, cupid-player)
  kullanicinin mevcut temasini/Marketplace'i silmeden guvenli sekilde uygular.
  Kurulumdan sonra Spotify icinden tek tikla, yeniden baslatmadan ve gecis animasyonuyla tema degistirilebilir.
.PARAMETER Theme
  Baslangic temasi: Vinyl veya Cupid.
.PARAMETER DryRun
  Hicbir sistem dosyasina yazmadan tum adimlari dogrular.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("Vinyl", "Cupid", "Neumorphic")]
  [string]$Theme,

  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$BuildScript = Join-Path $ProjectRoot "desktop\scripts\build-runtime.mjs"
$SourceThemeDir = Join-Path $ProjectRoot "desktop\themes\$Theme"
$SourceBundles = Join-Path $ProjectRoot "desktop\extensions\smt-theme-bundles.js"
$SourceSwitcher = Join-Path $ProjectRoot "desktop\extensions\theme-switcher.js"

$SchemeMap = @{ "Vinyl" = "vinyl"; "Cupid" = "cupid"; "Neumorphic" = "neumorphic" }
$Scheme = $SchemeMap[$Theme]

if (-not (Test-Path $SourceThemeDir)) {
  throw "Tema klasoru bulunamadi: $SourceThemeDir"
}

$SpicetifyAppData = Join-Path $env:APPDATA "spicetify"
$ConfigFile = Join-Path $SpicetifyAppData "config-xpui.ini"
$TargetThemeName = "SMT-$Theme"
$TargetThemeDir = Join-Path $SpicetifyAppData "Themes\$TargetThemeName"
$TargetExtDir = Join-Path $SpicetifyAppData "Extensions"
$TargetBundlesFile = Join-Path $TargetExtDir "smt-theme-bundles.js"
$TargetSwitcherFile = Join-Path $TargetExtDir "smt-theme-switcher.js"

$CustomAppsToInstall = @("vinyl-home", "cupid-player", "neumorphic-player")

$BackupDir = Join-Path $ProjectRoot ".backups"
$BackupConfig = Join-Path $BackupDir "config-xpui.original.ini"
$StateDir = Join-Path $ProjectRoot ".state"
$StateFile = Join-Path $StateDir "theme-state.json"

Write-Output "=== Spotify Multi-Theme Desktop Uygulama (Anlik Gecis Motoru) ==="
Write-Output "Proje Koku      : $ProjectRoot"
Write-Output "Baslangic Tema  : $Theme ($Scheme)"
Write-Output "Custom Apps     : $($CustomAppsToInstall -join ', ') (+ marketplace korunur)"
Write-Output "Mod             : $(if ($DryRun) { 'DRY-RUN (degisiklik yok)' } else { 'CANLI UYGULAMA' })"

if (-not (Test-Path $ConfigFile)) {
  throw "Spicetify yapilandirmasi bulunamadi: $ConfigFile"
}

# Anlik tema paketi (smt-theme-bundles.js) olustur
node $BuildScript
if ($LASTEXITCODE -ne 0) { throw "build-runtime.mjs hata verdi." }

if ($DryRun) {
  Write-Output "[DRY-RUN] 1. Orijinal config yedegi kontrol edilecek: $BackupConfig"
  Write-Output "[DRY-RUN] 2. Tema '$TargetThemeName' kopyalanacak (marketplace korunur)."
  Write-Output "[DRY-RUN] 3. Custom Apps: $($CustomAppsToInstall -join ', ') kopyalanacak."
  Write-Output "[DRY-RUN] 4. Extensions: smt-theme-bundles.js + smt-theme-switcher.js kopyalanacak."
  Write-Output "[DRY-RUN] 5. spicetify config + apply / backup apply calistirilacak."
  Write-Output "[DRY-RUN] Dogrulama basarili. Hicbir sistem dosyasi degistirilmedi."
  exit 0
}

if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null }
if (-not (Test-Path $BackupConfig)) {
  Copy-Item -Path $ConfigFile -Destination $BackupConfig -Force
  Write-Output "Orijinal Spicetify yapilandirmasi yedeklendi: $BackupConfig"
}

if (-not (Test-Path $TargetThemeDir)) { New-Item -ItemType Directory -Path $TargetThemeDir -Force | Out-Null }
Copy-Item -Path (Join-Path $SourceThemeDir "*") -Destination $TargetThemeDir -Recurse -Force

if (-not (Test-Path $TargetExtDir)) { New-Item -ItemType Directory -Path $TargetExtDir -Force | Out-Null }
Copy-Item -Path $SourceBundles -Destination $TargetBundlesFile -Force
Copy-Item -Path $SourceSwitcher -Destination $TargetSwitcherFile -Force

foreach ($app in $CustomAppsToInstall) {
  $srcApp = Join-Path $ProjectRoot "desktop\custom-apps\$app"
  $dstApp = Join-Path $SpicetifyAppData "CustomApps\$app"
  if (Test-Path $srcApp) {
    if (-not (Test-Path $dstApp)) { New-Item -ItemType Directory -Path $dstApp -Force | Out-Null }
    Copy-Item -Path (Join-Path $srcApp "*") -Destination $dstApp -Recurse -Force
  }
}

if (-not (Test-Path $StateDir)) { New-Item -ItemType Directory -Path $StateDir -Force | Out-Null }
$StateObj = @{
  activeTheme = $Theme.ToLowerInvariant()
  availableThemes = @("vinyl", "cupid", "neumorphic")
  spicetifyTheme = $TargetThemeName
  customApps = $CustomAppsToInstall
  colorScheme = $Scheme
  locale = "tr-TR"
  updatedAt = (Get-Date).ToString("o")
}
$StateObj | ConvertTo-Json | Set-Content -Path $StateFile -Encoding UTF8

spicetify config current_theme $TargetThemeName color_scheme $Scheme inject_css 1 replace_colors 1 inject_theme_js 1
# Siralama garanti: once smt-theme-bundles.js sonra smt-theme-switcher.js
spicetify config extensions smt-theme-switcher.js-
spicetify config extensions smt-theme-bundles.js-
spicetify config extensions smt-theme-bundles.js
spicetify config extensions smt-theme-switcher.js
foreach ($app in $CustomAppsToInstall) {
  spicetify config custom_apps $app
}

$XpuiSpa = Join-Path $env:APPDATA "Spotify\Apps\xpui.spa"
if (Test-Path $XpuiSpa) {
  Write-Output "Spotify guncellemesi tespit edildi (xpui.spa mevcut). 'spicetify backup apply' calistiriliyor..."
  spicetify backup apply
} else {
  spicetify apply
}
if ($LASTEXITCODE -ne 0) {
  throw "spicetify komutu hata verdi (cikis kodu: $LASTEXITCODE)"
}

Write-Output "Tamamlandi: $Theme + 3'lu canli gecis motoru (Vinyl / Cupid / Neumorphic) uygulandi."
