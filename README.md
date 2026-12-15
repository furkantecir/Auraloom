<div align="center">

# Auraloom

**Multi-Theme Spotify Desktop Customization Suite for Spicetify**  
*Three completely distinct visual worlds — Vinyl, Cupid, and Neumorphic — with custom transitions, full-screen themed lyrics, and persistent live switching.*

[![Spicetify Marketplace](https://img.shields.io/badge/Spicetify-Marketplace%20Ready-1DB954?style=for-the-badge&logo=spotify&logoColor=white)](https://github.com/spicetify/marketplace)
[![Spotify Desktop](https://img.shields.io/badge/Spotify%20Desktop-1.3.13%2B-131518?style=for-the-badge)](https://spicetify.app)
[![Languages](https://img.shields.io/badge/Languages-TR%20%7C%20EN-C9466B?style=for-the-badge)](#-türkçe)
[![License: MIT](https://img.shields.io/badge/License-MIT-43665C?style=for-the-badge)](./LICENSE)

[🇬🇧 English](#-english) • [🇹🇷 Türkçe](#-türkçe) • [📸 Gallery](#-live-screenshots--canlı-ekran-görüntüleri) • [🚀 Installation](#-installation)

</div>

---

## 📸 Live Screenshots / Canlı Ekran Görüntüleri

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./assets/previews/vinyl-live.png">
        <img src="./assets/previews/vinyl-live.png" alt="Auraloom — Vinyl Theme (Live Spotify Desktop)" width="100%" />
      </a>
      <br />
      <strong>01 • Vinyl</strong><br />
      <sub>Obsidian `#131518` & Warm Cream `#E6DFD1` • Spinning turntable, machined hi-fi S-tonearm & live crimson audio wave</sub>
    </td>
    <td align="center" width="50%">
      <a href="./assets/previews/cupid-live.png">
        <img src="./assets/previews/cupid-live.png" alt="Auraloom — Cupid Theme (Live Spotify Desktop)" width="100%" />
      </a>
      <br />
      <strong>02 • Cupid</strong><br />
      <sub>Midnight Plum `#261221` & Blush `#F7D9DC` • 16-bit pixel turntable room, retro windows, pixel cursor trail & star bar</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <a href="./assets/previews/neumorphic-live.png">
        <img src="./assets/previews/neumorphic-live.png" alt="Auraloom — Neumorphic Theme (Live Spotify Desktop)" width="76%" />
      </a>
      <br />
      <strong>03 • Neumorphic</strong><br />
      <sub>Sunlit Mint & Sage `#D6E0DC` • Unified horizontal soft-UI console, recessed circular album well, Floating Album Cards & capsule dock</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>More Views (Album Pages & Compact Windows) / Diğer Görünümler (Albüm & Kompakt Pencere)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./screenshots/vinyl-rev1-album-1440x900.png" alt="Vinyl Album View" width="100%" />
      <br /><sub>Vinyl — Album Detail</sub>
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/cupid-desktop-album-1440x900.png" alt="Cupid Album View" width="100%" />
      <br /><sub>Cupid — Retro Album Window</sub>
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/neumorphic-desktop-album-1440x900.png" alt="Neumorphic Album View" width="100%" />
      <br /><sub>Neumorphic — Soft Sage Album</sub>
    </td>
  </tr>
</table>
</details>

---

<a id="-english"></a>
## 🇬🇧 English

**Auraloom** transforms **Spotify Desktop** into three completely different, tactile visual worlds while preserving 100% of Spotify's native playback engine, library, queue, and user account.

### ✨ Highlights
- **3 Distinct Architectures (Not Just Recolors):**
  - **Vinyl:** Diagonal Obsidian/Warm Cream split stage, 33⅓ RPM spinning vinyl with fixed physical light reflection, machined S-tonearm, hi-fi matte bottom bar with tempo-reactive crimson audio wave, and editorial album/lyrics views.
  - **Cupid:** 16-bit cozy pixel-art turntable room with animated vinyl sheen & floating notes, retro pixel windows with pink bow & hearts, interactive 8-bit pixel star/heart cursor trail on the starry background, and golden star seek bar.
  - **Neumorphic:** Single unified horizontal soft-UI console in sunlit mint & sage, recessed circular album art well with octagonal equalizer/album badges, **Floating Album Cards** deck, 2×2 tactile queue tiles, and a floating capsule bottom dock.
- **Custom Per-Theme Transitions:** Switch themes live without restarting Spotify or interrupting playback — diagonal split wipe (Vinyl), 6-band 16-bit pixel curtain (Cupid), and mint radial emboss ripple (Neumorphic).
- **Per-Theme Full-Screen Lyrics:** Editorial obsidian lyrics (Vinyl), golden-star midnight plum lyrics (Cupid), and high-contrast sunlit sage lyrics (Neumorphic).
- **Turkish & English Support:** Built-in `tr-TR` and `en-US` localization with persistent theme & language storage (`localStorage`).
- **Safe Non-Destructive Setup:** Automatically backs up your existing Spicetify config (`.backups/`) and includes a one-command restore script.

### 🚀 Installation

#### Option 1 — Spicetify Marketplace (Theme Shell Only)
1. Open **Spicetify Marketplace → Themes** inside Spotify Desktop.
2. Search for **Auraloom** (`Auraloom — Vinyl`, `Auraloom — Cupid`, or `Auraloom — Neumorphic`) and click **Install**.

> *Note:* Spicetify Marketplace installs a single theme's `user.css` + `color.ini` + `theme.js`. For the **full interactive Custom Apps** (spinning vinyl stage, 16-bit Cupid room, Neumorphic horizontal console) and **instant 1-click 3-theme live switching**, use Option 2 below.

#### Option 2 — Full Interactive 3-Theme Suite (Recommended, Windows PowerShell)
Requires **Spotify Desktop** (`1.3.13+`), **Spicetify CLI** (`2.46+`), and **Node.js**.

```powershell
git clone https://github.com/furkantecir/Auraloom.git
cd Auraloom

# Dry-run check (touches zero system files):
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl -DryRun

# Live install (installs all 3 themes + 3 Custom Apps + live switcher; backs up your original config):
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl

# Restore your previous Spicetify / Marketplace setup anytime:
.\desktop\scripts\restore-original.ps1
```

### ⌨️ Shortcuts Inside Spotify
| Action | Shortcut / Control |
| :--- | :--- |
| Switch to next theme (with custom transition) | Click **`⇄`** in top bar or press **`Alt + T`** |
| Open Theme & Language Switcher (`TR` / `EN`) | Right-click **`⇄`**, press **`Shift + Alt + T`**, or open Profile Menu |
| Jump directly to a theme's Custom App | Click top-left **`◉ Plak`**, **`♥ Cupid`**, or **`♪ Neumorphic`** |

### 📱 Android Note
Android `color.ini` palettes (6 WCAG-verified schemes) and `1080×2400` backgrounds for `spicetify/morphe-patches v1.4.0` are included under [`android/`](./android/). Because Spotify Android is a native app and Morphe currently supports color palettes and backgrounds only (not desktop CSS/JS layouts), Android is kept as an optional companion package — see [`ANDROID-LIMITATIONS.md`](./ANDROID-LIMITATIONS.md).

---

<a id="-türkçe"></a>
## 🇹🇷 Türkçe

**Auraloom**, Spotify'ın mevcut müzik oynatma altyapısını, kütüphanesini, sırasını ve hesabını tamamen koruyarak **Spotify Desktop** deneyimini birbirinden tamamen farklı üç tasarım dünyasına dönüştürür.

### ✨ Öne Çıkan Özellikler
- **3 Özgün Mimari (Sadece Renk Değişimi Değil):**
  - **Vinyl:** Çapraz Obsidian / Sıcak Krem sahne, çalarken dönen plak ve sabit ışık yansıması, işlenmiş Hi-Fi S-tonearm kolu, canlı kırmızı ses dalgalı mat alt bar ve editoryal albüm/şarkı sözleri görünümü.
  - **Cupid:** 16-bit piksel sanat pikap odası, çalarken dönen pikap parıltısı ve süzülen notalar, fiyonklu/kalpli retro piksel pencereler, arka planda fareyle gezerken çıkan 8-bit piksel yıldız/kalp izi ve altın yıldızlı ilerleme çubuğu.
  - **Neumorphic:** Mint ve adaçayı tonlarında tek parça yatay yumuşak konsol, gömülü dairesel albüm havuzu + sekizgen rozetler, **Yüzen Albüm Kartları**, 2×2 dokunsal sıra karoları ve yüzen kapsül alt oynatıcı dock'u.
- **Her Temaya Özel Geçiş Animasyonları:** Spotify'ı yeniden başlatmadan ve müziği kesmeden tek tıkla geçiş — çapraz siyah/krem perde (Vinyl), 6 şeritli 16-bit piksel perde (Cupid) ve mint dairesel kabartma dalgası (Neumorphic).
- **Temaya Özel Tam Ekran Şarkı Sözleri:** Her temanın kendi renk ve atmosferine uyarlanmış okunaklı tam ekran şarkı sözleri.
- **Türkçe Öncelikli & Çift Dilli:** Dahili `tr-TR` ve `en-US` desteği, kalıcı tema/dil seçimi (`localStorage`).
- **Güvenli Kurulum & Geri Yükleme:** Mevcut Spicetify yapılandırmanızı (`.backups/`) korur; tek komutla eski temanıza dönebilirsiniz.

### 🚀 Kurulum

#### Seçenek 1 — Spicetify Marketplace (Sadece Tema Kabuğu)
1. Spotify Desktop içinde **Spicetify Marketplace → Temalar** sekmesini açın.
2. **Auraloom** (`Auraloom — Vinyl`, `Auraloom — Cupid` veya `Auraloom — Neumorphic`) yazıp **Yükle** butonuna basın.

> *Not:* Marketplace üzerinden yalnızca seçilen temanın `user.css` + `color.ini` + `theme.js` dosyaları kurulur. **Özel etkileşimli ekranlar** (dönen plak sahnesi, 16-bit Cupid odası, Neumorphic yatay konsol) ve **tek tıkla 3'lü canlı geçiş motoru** için Seçenek 2'yi kullanın.

#### Seçenek 2 — Tam Etkileşimli 3'lü Paket (Önerilen, Windows PowerShell)
Gereksinimler: **Spotify Desktop** (`1.3.13+`), **Spicetify CLI** (`2.46+`) ve **Node.js**.

```powershell
git clone https://github.com/furkantecir/Auraloom.git
cd Auraloom

# Kuru test (hiçbir sistem dosyasına dokunmaz):
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl -DryRun

# Canlı kurulum (3 tema + 3 Custom App + canlı geçiş motoru; özgün ayarlarınız yedeklenir):
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl

# İstediğiniz zaman eski Spicetify / Marketplace kurulumuna tek komutla dönün:
.\desktop\scripts\restore-original.ps1
```

### ⌨️ Spotify İçi Kısayollar
| İşlem | Kısayol / Kontrol |
| :--- | :--- |
| Sonraki temaya geç (özel geçiş animasyonuyla) | Üst bardaki **`⇄`** ikonu veya **`Alt + T`** |
| Tema & Dil Seçiciyi aç (`TR` / `EN`) | **`⇄`** üzerine sağ tık, **`Shift + Alt + T`** veya Profil Menüsü |
| Doğrudan bir temanın ekranına geç | Sol üstteki **`◉ Plak`**, **`♥ Cupid`** veya **`♪ Neumorphic`** ikonu |

### 📁 Proje Yapısı
- `manifest.json` — Spicetify Marketplace çoklu tema tanımı
- `desktop/themes/{Vinyl,Cupid,Neumorphic}/` — Tema dosyaları (`color.ini`, `user.css`, `theme.js`)
- `desktop/custom-apps/{vinyl-home,cupid-player,neumorphic-player}/` — Özel etkileşimli oynatıcı uygulamaları
- `desktop/extensions/` — Canlı 3'lü geçiş motoru ve tema/dil seçici (`theme-switcher.js`)
- `desktop/scripts/` — Derleme (`build-runtime.mjs`), kurulum (`apply-theme.ps1`) ve geri yükleme (`restore-original.ps1`)
- `shared/` — Ortak tasarım tokenları ve `tr-TR` / `en-US` çevirileri
- `android/` — İsteğe bağlı Android Morphe `v1.4.0` renk paletleri (`ANDROID-LIMITATIONS.md` ile)

---

<div align="center">
  <sub>Made with care by <a href="https://github.com/furkantecir">@furkantecir</a> • Licensed under <a href="./LICENSE">MIT</a></sub>
</div>
