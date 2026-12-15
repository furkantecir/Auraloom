<#
.SYNOPSIS
  3 temalik Android Morphe paketini (Vinyl, Cupid, Neumorphic color.ini + 1080x2400 arka planlar
  + Turkce kurulum kilavuzu) telefona kolayca aktarilacak tek klasor ve ZIP olarak paketler.
  Telefona otomatik kurulum yapmaz; mevcut APK'ya dokunmaz.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$DistDir = Join-Path $ProjectRoot "dist"
$PackDir = Join-Path $DistDir "android-pack"
$ZipPath = Join-Path $DistDir "android-pack.zip"

if (Test-Path $PackDir) { Remove-Item -Path $PackDir -Recurse -Force }
if (Test-Path $ZipPath) { Remove-Item -Path $ZipPath -Force }
New-Item -ItemType Directory -Path $PackDir -Force | Out-Null

$Themes = @(
  @{ Folder = "01-Vinyl";      Key = "vinyl";      Bg = "vinyl-bg.png" },
  @{ Folder = "02-Cupid";      Key = "cupid";      Bg = "cupid-bg.png" },
  @{ Folder = "03-Neumorphic"; Key = "neumorphic"; Bg = "neumorphic-bg.png" }
)

foreach ($t in $Themes) {
  $dst = Join-Path $PackDir $t.Folder
  New-Item -ItemType Directory -Path $dst -Force | Out-Null

  $srcIni = Join-Path $ProjectRoot "android\palettes\$($t.Key)\color.ini"
  $srcDoc = Join-Path $ProjectRoot "android\palettes\$($t.Key)\README.tr.md"
  $srcBg  = Join-Path $ProjectRoot "android\assets\$($t.Bg)"

  Copy-Item -Path $srcIni -Destination (Join-Path $dst "color.ini") -Force
  Copy-Item -Path $srcDoc -Destination (Join-Path $dst "README.tr.md") -Force
  Copy-Item -Path $srcBg  -Destination (Join-Path $dst $t.Bg) -Force
}

Copy-Item -Path (Join-Path $ProjectRoot "ANDROID-LIMITATIONS.md") -Destination (Join-Path $PackDir "ANDROID-LIMITATIONS.md") -Force

$Guide = @"
======================================================================
SPOTIFY ANDROID (MORPHE v1.4.0 / SPOTIFY 9.2.4.2644) KURULUM REHBERI
======================================================================

Bu paket 3 temanin telefon icin hazirlanmis renk paletlerini (color.ini)
ve 1080x2400 dikey arka plan gorsellerini icerir:

  1) 01-Vinyl/       -> [vinyl-obsidian], [vinyl-warm-slate] + vinyl-bg.png
  2) 02-Cupid/       -> [cupid-plum-velvet], [cupid-blush-light] + cupid-bg.png
  3) 03-Neumorphic/  -> [neumorphic-sage-light], [neumorphic-pine-night] + neumorphic-bg.png

ADIM ADIM KURULUM (MEVCUT APK BOZULMAZ):
1. android-pack.zip dosyasini telefonunuza aktarin (USB / Quick Share / Telegram)
   ve bir klasore cikarin (ornek: Download/SpotifyTemalar).
2. Yamali Spotify Android uygulamanizi acin:
   Ayarlar -> Spicetify -> Tema (Theme) bolumune girin.
3. Istediginiz temanin klasorundeki 'color.ini' dosyasini ice aktarin ve
   icindeki semalardan birini secin.
4. Istege bagli olarak arka plan gorseli alanindan ayni klasordeki
   '*-bg.png' dosyasini secin.
   (Not: Arka plan gorseliyle birlikte koyu semalar — vinyl-obsidian,
   cupid-plum-velvet, neumorphic-pine-night — en yuksek okunurlugu verir.)

TEKNIK SINIR NOTU:
spicetify/morphe-patches v1.4.0 Android'de yalnizca 16 renk rolunu ve
arka plan gorselini degistirir; masaustundeki ozel pencere/plak/konsol
yerlesimlerini telefona koymaz. Detaylar: ANDROID-LIMITATIONS.md
"@

Set-Content -Path (Join-Path $PackDir "TELEFONA-KURULUM.txt") -Value $Guide -Encoding UTF8

Compress-Archive -Path (Join-Path $PackDir "*") -DestinationPath $ZipPath -Force
$ZipSize = (Get-Item $ZipPath).Length
Write-Output "Android paketi olusturuldu:"
Write-Output "  Klasor : $PackDir"
Write-Output "  ZIP    : $ZipPath ($ZipSize bytes)"
