# THEME 01 — Vinyl (Android / Morphe Kurulum Rehberi)

Bu rehber, **Spotify Android `9.2.4.2644` (ARM64)** ve **`spicetify/morphe-patches` (`v1.4.0`)** altyapısı için hazırlanmıştır.

> **Güvenlik Notu:** Bu klasör yalnızca palet ve arka plan varlıklarını içerir. Telefonunuza otomatik kurulum yapılmaz ve mevcut Morphe imzalama ayarlarınız değiştirilmez.

## Gereksinimler

- Android **11 veya üzeri** (`ThemePatch.kt` gereksinimi)
- Morphe Manager içinde `spicetify/morphe-patches` kaynağının ekli olması
- Yamalanmış Spotify `9.2.4.2644` kurulumunda **Theme colors** yamasının etkin olması

## Uygulama Adımları

1. Telefonunuzda yamalı **Spotify** uygulamasını açın.
2. **Ayarlar → Spicetify → Theme colors** menüsüne gidin.
3. [`color.ini`](./color.ini) dosyasındaki `[vinyl-obsidian]` (önerilen) veya `[vinyl-warm-slate]` bölümünü kopyalayıp **color.ini içe aktar / yapıştır** alanına yapıştırın.
4. *(İsteğe bağlı)* Arka plan görseli olarak [`android/assets/vinyl-bg.png`](../../assets/vinyl-bg.png) görselini seçin.
   - Morphe'nin `ThemeBackground` sistemi görselin üzerine otomatik olarak okunabilirlik perdesi (`0x80000000`) uygular; bu görsel o perde altında da plak halkalarını koruyacak şekilde kalibre edilmiştir.
5. Uygulama yeniden başlatma istediğinde onaylayın. Seçtiğiniz tema kalıcı olarak `spicetify_theme` tercihlerinde saklanır ve sonraki açılışlarda otomatik yüklenir.

## Bilinen Android Sınırları

Android sürümü, Masaüstü CSS/DOM yapısını değil Morphe'nin native renk/tema enjeksiyonunu kullanır. Masaüstündeki çapraz bölünmüş plak sahnesi yerine tek sütunlu, dokunmatik öncelikli koyu palet uygulanır. Ayrıntılar için [ANDROID-LIMITATIONS.md](../../../ANDROID-LIMITATIONS.md) dosyasına bakın.
