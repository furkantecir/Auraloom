# Auraloom

Three custom themes for Spotify Desktop (Spicetify): **Vinyl**, **Cupid**, and **Neumorphic**.

[English](#english) · [Türkçe](#turkce)

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./assets/previews/vinyl-live.png">
        <img src="./assets/previews/vinyl-live.png" alt="Vinyl" width="100%" />
      </a>
      <br />
      <strong>Vinyl</strong>
    </td>
    <td align="center" width="50%">
      <a href="./assets/previews/cupid-live.png">
        <img src="./assets/previews/cupid-live.png" alt="Cupid" width="100%" />
      </a>
      <br />
      <strong>Cupid</strong>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <a href="./assets/previews/neumorphic-live.png">
        <img src="./assets/previews/neumorphic-live.png" alt="Neumorphic" width="76%" />
      </a>
      <br />
      <strong>Neumorphic</strong>
    </td>
  </tr>
</table>

<details>
<summary>Album Views / Albüm Görünümleri</summary>
<br />
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./screenshots/vinyl-rev1-album-1440x900.png" alt="Vinyl Album" width="100%" />
      <br />Vinyl
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/cupid-desktop-album-1440x900.png" alt="Cupid Album" width="100%" />
      <br />Cupid
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/neumorphic-desktop-album-1440x900.png" alt="Neumorphic Album" width="100%" />
      <br />Neumorphic
    </td>
  </tr>
</table>
</details>

---

<a id="english"></a>
## English

### Themes
- **Vinyl** — Obsidian and warm cream split layout, turntable view with S-tonearm, live waveform seek bar, and dark lyrics view.
- **Cupid** — Retro pixel-art player window, midnight plum and blush palette, star seek bar, and cursor pixel trail.
- **Neumorphic** — Soft mint and sage horizontal console, circular album well, floating album cards, and capsule bottom bar.

### Install

**Spicetify Marketplace (theme shell):**  
Search for `Auraloom` in Spicetify Marketplace -> Themes and install **Vinyl**, **Cupid**, or **Neumorphic**.

**Full Suite (all 3 themes + Custom Apps + live theme switching, Windows PowerShell):**

```powershell
git clone https://github.com/furkantecir/Auraloom.git
cd Auraloom
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl
```

Restore your previous Spicetify setup:

```powershell
.\desktop\scripts\restore-original.ps1
```

### Shortcuts
- `Alt + T` or top-bar `⇄` — Switch theme
- `Shift + Alt + T` or right-click `⇄` — Open theme and language menu (`TR` / `EN`)

---

<a id="turkce"></a>
## Türkçe

### Temalar
- **Vinyl** — Siyah ve sıcak krem çapraz yerleşim, S-tonearm plak sahnesi, canlı ses dalgalı alt bar ve koyu şarkı sözleri.
- **Cupid** — Retro piksel oynatıcı penceresi, gece erik ve pembe palet, yıldızlı ilerleme çubuğu ve arka plan piksel fare izi.
- **Neumorphic** — Mint ve adaçayı yatay konsol, gömülü dairesel albüm alanı, yüzen albüm kartları ve kapsül alt bar.

### Kurulum

**Spicetify Marketplace (tema kabuğu):**  
Spicetify Marketplace -> Temalar içinde `Auraloom` arayıp **Vinyl**, **Cupid** veya **Neumorphic** temasını kurun.

**Tam Paket (3 tema + Custom App ekranları + anlık tema geçişi, Windows PowerShell):**

```powershell
git clone https://github.com/furkantecir/Auraloom.git
cd Auraloom
.\desktop\scripts\apply-theme.ps1 -Theme Vinyl
```

Eski Spicetify kurulumuna dönmek için:

```powershell
.\desktop\scripts\restore-original.ps1
```

### Kısayollar
- `Alt + T` veya üst bardaki `⇄` — Temayı değiştir
- `Shift + Alt + T` veya `⇄` sağ tık — Tema ve dil menüsü (`TR` / `EN`)

---

[MIT License](./LICENSE)
