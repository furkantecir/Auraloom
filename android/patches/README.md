# Android Patches Durumu (`spicetify/morphe-patches`)

- **İncelenen Kaynak:** `https://github.com/spicetify/morphe-patches`
- **Son Doğrulanan Sürüm:** `v1.4.0` (2026-12-07)
- **Hedef Spotify Sürümü:** `9.2.4.2644` (ARM64)

## Neden Ayrı Özel Patch Derlenmedi?

1. Geliştirme ortamında `adb` ve `java` (JDK) kurulu değildir; ayrıca mevcut Morphe imzalama yapılandırmasını değiştirmeme kuralı geçerlidir.
2. `spicetify/morphe-patches` `v1.4.0` hâlihazırda **Theme colors** (`ThemePatch.kt` + `ThemeComposePatch.kt`), **ThemeBackground**, **Home Pins**, **Hide Ads**, **Hide Premium Tab** ve **Spicetify Extensions** yeteneklerini sunmaktadır.
3. THEME 01 (Vinyl) için gereken palet eşlemesi (16 rol) ve özel arka plan görseli mevcut Morphe yamasıyla doğrudan uyumludur.

Gelecek aşamalarda (özellikle **Aşama 3 — Neumorphic**) yerleşim veya özel bileşen yaması gerekirse, tüm uygulanabilirlik sınırları [ANDROID-LIMITATIONS.md](../../ANDROID-LIMITATIONS.md) belgesinde açıkça listelenmiştir.
