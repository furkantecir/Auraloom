# THEME 03 — Neumorphic (Android Morphe Paketi)

Bu paket, **Neumorphic Player** referansının mint ve adaçayı yeşili yumuşak yüzey karakterini **Spotify Android `9.2.4.2644` (ARM64)** + **`spicetify/morphe-patches v1.4.0`** altyapısına uyarlar.

## İçerik
- `color.ini`: 16 Morphe renk rolünü eksiksiz tanımlayan iki WCAG doğrulamalı şema:
  - **`[neumorphic-sage-light]`** — Referanstaki ferah mint/adaçayı (`#D6E0DC`) yüzey + koyu ardıç (`#1E2925`) tipografi (`~11:1` kontrast).
  - **`[neumorphic-pine-night]`** — Gece kullanımı ve `neumorphic-bg.png` arka plan görseli (Morphe'nin sabit `%50` karartma perdesi `0x80000000`) ile maksimum netlik sunan koyu çam-adaçayı (`#1A2320`) şema (`~13.7:1` kontrast).
- `../../assets/neumorphic-bg.png`: `1080×2400` dikey, yumuşak kabartma ışık halesi ve dairesel odak halkalı adaçayı arka planı.

## Kurulum (Mevcut APK'ya Zarar Vermeden)
1. Çalışan yamalı Spotify Android uygulamanızda **Ayarlar → Spicetify → Tema (Theme)** bölümünü açın.
2. `color.ini` dosyasını telefona aktarıp içe aktarın ve istediğiniz şemayı (`neumorphic-sage-light` veya `neumorphic-pine-night`) seçin.
3. İsteğe bağlı olarak arka plan görseli alanından `neumorphic-bg.png` dosyasını seçin (`neumorphic-pine-night` ile önerilir).
4. Seçim Android `SharedPreferences` (`spicetify_theme`) içinde kalıcı saklanır; uygulama yeniden açıldığında aynı temayla başlar.

## Teknik Sınırlamalar (Dürüst Not)
Ayrıntılar [ANDROID-LIMITATIONS.md](../../../ANDROID-LIMITATIONS.md) dosyasındadır:
- `spicetify/morphe-patches v1.4.0` yalnızca **16 renk rolü** ve **arka plan görseli** değiştirir; Spotify Android'in yerleşik Compose/XML bileşenlerine çift yumuşak CSS gölgesi (`box-shadow`), sekizgen rozet veya özel dairesel gömülü albüm havuzu enjekte etmez.
- Bu nedenle Android tarafında gerçek desteklenen yetenekler (renk hiyerarşisi, yüksek kontrastlı adaçayı/mint paleti, sakin arka plan ve kalıcı tema seçimi) en temiz ve okunabilir biçimde uygulanır; desteklenmeyen görsel efektler varmış gibi gösterilmez.
