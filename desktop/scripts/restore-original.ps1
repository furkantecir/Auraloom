<#
.SYNOPSIS
  Kullanicinin ozgun Spicetify tema/eklenti secimini (ornek: marketplace) guvenli sekilde geri yukler.
  Spotify surum guncellemesi varsa [Backup] bilgisini bozmadan 'spicetify config' + 'backup apply' kullanir.
.PARAMETER DryRun
  Dosyalari degistirmeden geri yukleme adimlarini gosterir.
#>
[CmdletBinding()]
param(
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$SpicetifyAppData = Join-Path $env:APPDATA "spicetify"
$ConfigFile = Join-Path $SpicetifyAppData "config-xpui.ini"
$BackupConfig = Join-Path $ProjectRoot ".backups\config-xpui.original.ini"
$XpuiSpa = Join-Path $env:APPDATA "Spotify\Apps\xpui.spa"

$OrigTheme = "marketplace"
$OrigScheme = ""
$OrigExtensions = ""

if (Test-Path $BackupConfig) {
  foreach ($line in Get-Content $BackupConfig) {
    if ($line -match "^\s*current_theme\s*=\s*(.*)$") { $OrigTheme = $Matches[1].Trim() }
    elseif ($line -match "^\s*color_scheme\s*=\s*(.*)$") { $OrigScheme = $Matches[1].Trim() }
    elseif ($line -match "^\s*extensions\s*=\s*(.*)$") { $OrigExtensions = $Matches[1].Trim() }
  }
}

Write-Output "=== Orijinal Spicetify Yapilandirmasini Geri Yukleme ==="
Write-Output "Hedef Tema    : $OrigTheme"
Write-Output "Hedef Sema    : $(if ($OrigScheme) { $OrigScheme } else { '(bos)' })"
Write-Output "Hedef Eklenti : $(if ($OrigExtensions) { $OrigExtensions } else { '(bos)' })"

if ($DryRun) {
  Write-Output "[DRY-RUN] spicetify config ile orijinal tema/sema/eklenti geri yuklenecek ve apply calistirilacak."
  exit 0
}

spicetify config current_theme $OrigTheme color_scheme $OrigScheme
spicetify config custom_apps vinyl-home-
spicetify config custom_apps cupid-player-
spicetify config custom_apps neumorphic-player-
if ($OrigExtensions) {
  spicetify config extensions $OrigExtensions
} else {
  spicetify config extensions smt-theme-switcher.js-
  spicetify config extensions smt-theme-bundles.js-
}

if (Test-Path $XpuiSpa) {
  spicetify backup apply
} else {
  spicetify apply
}
if ($LASTEXITCODE -ne 0) {
  throw "spicetify geri yukleme sirasinda hata olustu (cikis kodu: $LASTEXITCODE)"
}

Write-Output "Orijinal yapilandirma basariyla geri yuklendi."
