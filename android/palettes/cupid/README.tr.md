# THEME 02 — Cupid (Android / Morphe Kurulum Rehberi)

Bu rehber, **Spotify Android `9.2.4.2644` (ARM64)** ve **`spicetify/morphe-patches` (`v1.4.0`)** altyapısı için hazırlanmıştır.

> **Tasarım Notu:** Cupid'in masaüstündeki pencere çerçevesi telefona sıkıştırılmamıştır. Mobil sürüm, Cupid'in pembe / krem / bordo / gece erik nostaljik kimliğini dokunmatik tek sütunlu doğal bir renk paleti ve yıldızlı gece arka planıyla sunar.

## Uygulama Adımları

1. Telefonunuzda yamalı **Spotify** uygulamasını açın.
2. **Ayarlar → Spicetify → Theme colors** menüsüne gidin.
3. [`color.ini`](./color.ini) içindeki **`[cupid-plum-velvet]`** (önerilen) veya **`[cupid-blush-light]`** bloğunu kopyalayıp **color.ini yapıştır / içe aktar** alanına yapıştırın.
4. *(İsteğe bağlı, `[cupid-plum-velvet]` ile önerilir)* [`android/assets/cupid-bg.png`](../../assets/cupid-bg.png) görselini arka plan olarak seçin.
   - `[cupid-blush-light]` seçerseniz Morphe'nin sabit `%50` siyah perdesi (`0x80000000`) açık arka planı karartacağı için arka plan görseli olmadan kullanmanız önerilir.
5. Spotify'ı yeniden başlatın; seçiminiz kalıcı olarak saklanır.

Teknik sınırlar için [ANDROID-LIMITATIONS.md](../../../ANDROID-LIMITATIONS.md) dosyasına bakın.
