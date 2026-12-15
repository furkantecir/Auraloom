# Mimari ve Teknik Uygulanabilirlik Raporu

**Proje Tanımı (Nötr İç Kimlik):** `spotify-multi-theme` (sınıf/değişken öneki: `smt-`)  
**Kapsam:** Spotify Desktop (Windows) ve Spotify Android için Türkçe öncelikli, üç farklı görsel tasarım dünyası sunan modüler tema ve eklenti projesi.

---

## 1. İncelenen Mevcut Ortam (Doğrulanmış Bulgular)

| Bileşen | Doğrulanmış Değer | Kaynak / Konum |
| --- | --- | --- |
| İşletim Sistemi | Windows 11 Home Single Language `10.0.26300` (Build `26300`) | Sistem sorgusu |
| Spotify Desktop | `1.3.12.2781` (`1.3.12.2781.g1dd5c2566d12`) | `C:\Users\FuTe\AppData\Roaming\Spotify\Spotify.exe` |
| Spicetify CLI | `2.46.7` | `C:\Users\FuTe\AppData\Local\spicetify\spicetify.exe` |
| Mevcut Spicetify Teması | `marketplace` (`custom_apps = marketplace`, `extensions =` boş) | `C:\Users\FuTe\AppData\Roaming\spicetify\config-xpui.ini` |
| Masaüstü Geliştirme Araçları | `node`, `npm`, `python` 3.11, `git`, Chrome, Edge | Yerel PATH kontrolü |
| Android CLI / SDK Araçları | `adb` ve `java` (JDK) bilgisayarda kurulu **değil** | Yerel PATH kontrolü |
| Morphe Patch Kaynağı | `spicetify/morphe-patches` — son sürüm **`v1.4.0`** (2026-12-07) | GitHub API / `README.md` |
| Hedef Android Spotify | **`9.2.4.2644` (ARM64)** | `ThemeResources.kt` / `Compatibility.kt` |

---

## 2. İki Platform, Tek Tasarım Dili Mimarisi

```text
shared/
  design-tokens/     -> Tema tasarım tokenları (vinyl.json, cupid.json, neumorphic.json)
  localization/      -> Merkezi Türkçe (tr-TR.json) ve İngilizce fallback (en-US.json)
  assets/            -> Ortak görsel varlıklar (gerektiğinde)
desktop/
  themes/Vinyl/      -> color.ini + user.css + theme.js + assets/
  extensions/        -> theme-switcher.js (kalıcı tema + dil seçici)
  scripts/           -> apply-theme.ps1, restore-original.ps1 (yedeklemeli güvenli geçiş)
android/
  palettes/vinyl/    -> Morphe uyumlu color.ini + theme-meta.json + README.tr.md
  patches/           -> Morphe yama stratejisi notları
  assets/            -> vinyl-bg.png (1080x2400 ThemeBackground uyumlu arka plan)
tests/
  validate-project.mjs
  capture-screenshots.mjs
  preview/           -> Gerçek user.css + theme.js + theme-switcher.js ile DOM doğrulama
```

### Masaüstü (Spicetify 2.46.7 + Spotify 1.3.13.2972 — Hibrit Custom App + Full-Shell Tema)

**Revision 01 Mimari Kararı: Neden Yalnızca `user.css` Yeterli Değil?**

| Yaklaşım | Neyi Yapabilir? | Teknik Sınır / Maliyet |
| --- | --- | --- |
| **Yalnızca `color.ini` + `user.css`** | Renkler, ince sol ray, seffaf ust bar, alt oynatıcı tasarımı, albüm/liste görünüm düzeni. | Spotify'ın algoritmik Ana Sayfa raflarını (renkli radyo kartları, sanallaştırılmış ızgara) bozmadan tam ekran çapraz bölünmüş plak kompozisyonuna dönüştüremez; yalnızca üstte sıkışık bir şerit eklenebilir (Revision 00'da reddedildi). |
| **Hibrit: Spicetify Custom App (`vinyl-home`) + Full-Shell Tema (`SMT-Vinyl`)** | Tam ekran `103deg` Siyah/Krem bölünmesi, merkezde 430px anıtsal statik plak + tonearm, sol numaralı `A Yüzü` parça listesi, sağ albüm kapağı şeridi ve gerçek `Spicetify.Player` / `Queue` / `Platform` bağlantısı. `user.css` ise ince sol navigasyon rayını, 2 sütunlu Albüm Detay sayfasını ve minimalist VinylList alt oynatıcıyı yönetir. | **Bakım Maliyeti:** Spotify otomatik güncellemesi (ör. `1.3.12` → `1.3.13`) geldiğinde `spicetify backup apply` gerekir (`apply-theme.ps1` bunu otomatik algılar). Spotify dahili DOM sınıfları değişirse yalnızca `user.css` içindeki native rota seçicileri güncellenir; `vinyl-home` Custom App kendi React DOM'una sahip olduğu için kırılmaya çok daha dayanıklıdır. |

- **Custom App (`desktop/custom-apps/vinyl-home/`):** `manifest.json`, `style.css`, `index.js` — `marketplace` kaldırılmadan yanına eklenir (`custom_apps = marketplace|vinyl-home`).
- **Full-Shell Tema (`desktop/themes/Vinyl/`):** `color.ini`, `user.css`, `theme.js` — 3 sütunlu standart Spotify kalabalığını sadeleştirip ince koyu sol ray (`56px`), seffaf üst navigasyon, 2 sütunlu Albüm Detay (sol `%39` Charcoal dosya / sağ `%61` Warm Cream parça listesi) ve minimalist VinylList alt oynatıcı barı oluşturur.
- **Kalıcı Tema & Dil Seçimi (`theme-switcher.js` + `apply-theme.ps1`):** `localStorage` (`smt:activeTheme`, `smt:locale`) + `.state/theme-state.json`. Orijinal `config-xpui.ini` `.backups/config-xpui.original.ini` içinde korunur.

### Android (`spicetify/morphe-patches` v1.4.0 + Spotify 9.2.4.2644)
- **Renk Motoru (`ThemePatch.kt` + `ThemeComposePatch.kt`):** Android 11+ `ResourcesLoader` (`ThemeTable.java`) ve Android 14+ `FabricatedOverlay` (`ThemeOverlay`) ile 16 Spicetify rolünü (`main`, `main-elevated`, `card`, `highlight`, `highlight-elevated`, `text`, `subtext`, `button`, `button-active`, `on-button`, `button-disabled`, `selected-row`, `tab-active`, `notification`, `notification-error`, `shadow`) çalışma zamanında uygular.
- **Arka Plan Desteği (`ThemeBackground.java`):** `main_content` arkasına tam ekran görsel yerleştirir (`0x80000000` okunabilirlik perdesiyle).
- **Kalıcılık:** Morphe Spicetify ayarlarındaki `SharedPreferences` (`spicetify_theme`) içinde tutulur; uygulama her açılışta temayı otomatik yeniden uygular.

---

## 3. Referans Görsel Analiz Özeti

1. **VinylList (THEME 01 Ana Referans):** Siyah (`#131518`) ve sıcak krem (`#E6DFD1`) keskin çapraz ayrımı, sol sütunda numaralı parça listesi ve büyük `A Yüzü` filigranı, ortada büyük plak ve metalik tonearm, sağda albüm bilgi bloğu + net beyaz `Çal` hap butonu, altta sol beyaz kare vurgulu kompakt koyu oynatıcı bar.
2. **Floating Album Cards (Destekleyici Referans):** Kartlarda belirgin katman derinliği, temiz köşe yuvarlatması ve alt oynatıcıda ortalanmış kompakt parça kapsülü (sonsuz carousel veya sürekli hareket olmadan).
3. **Cupid Player (Aşama 2 Referans):** Pembe, krem ve bordo piksel sanat çerçeveli nostaljik oynatıcı penceresi (Aşama 2'de ele alınacaktır).
4. **Neumorphic Player (Aşama 3 Android Öncelikli Referans):** Mint/adaçayı yumuşak yüzeyler, dengeli kabartma gölgeler ve belirgin mobil oynatıcı kontrolleri (Aşama 3'te ele alınacaktır).

---

## 4. Koruma Kuralları

- Kullanıcının mevcut `C:\Users\FuTe\AppData\Roaming\spicetify\Themes\marketplace` ve `config-xpui.ini` dosyaları değiştirilmedi / silinmedi.
- Bilgisayarda otomatik `spicetify apply` veya telefona otomatik APK kurulumu yapılmaz.
- Aşama 1 (**Vinyl**) için görsel kullanıcı onayı alınmadan Aşama 2 (**Cupid**) ve Aşama 3 (**Neumorphic**) kodlamasına geçilmez.
