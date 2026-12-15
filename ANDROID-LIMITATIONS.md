# Android Teknik Sınırları (`ANDROID-LIMITATIONS.md`)

Bu belge, **`spicetify/morphe-patches` (`v1.4.0`, hedef Spotify `9.2.4.2644` ARM64)** kaynak kodunun (`ThemePatch.kt`, `ThemeResources.kt`, `ThemeComposePatch.kt`, `ThemeResolver.java`, `ThemeBackground.java`, `SpicetifyTheme.java`) doğrudan incelenmesine dayanmaktadır.

---

## 1. Morphe Ekosisteminin Doğrulanmış Yetenekleri

1. **16 Renk Rolü Desteği:**
   `ThemeResolver.ROLES` yalnızca şu 16 Spicetify rolünü tanır ve Spotify kaynaklarına / Compose Encore paletine eşler:
   `main`, `main-elevated`, `card`, `highlight`, `highlight-elevated`, `text`, `subtext`, `button`, `button-active`, `on-button`, `button-disabled`, `selected-row`, `tab-active`, `notification`, `notification-error`, `shadow`.
2. **`color.ini` ve `--spice-*` İçe Aktarma:**
   `SpicetifyTheme.java` masaüstü `color.ini` dosyalarını ve `--spice-*` CSS değişkenlerini ayrıştırıp Spotify Ayarları → Spicetify → Theme Colors içinden kalıcı olarak (`SharedPreferences: spicetify_theme`) saklar.
3. **Arka Plan Görseli (`ThemeBackground.java`):**
   Seçilen görseli `main_content` arkasına yerleştirir; isteğe bağlı bulanıklık (`BLUR_SIZE = 540`) uygular ve `main` rengini neredeyse saydam (`0x01......`), `card` rengini `%25` opaklıkta (`0x40......`) yapar.
4. **Eklenti & Navigasyon Yamaları:**
   `Hide Premium tab`, `Pin shortcuts on Home`, `Hide ads`, `Clean sharing links` ve 30+ ported Spicetify extension (`ExtensionsPatch.kt`).

---

## 2. Doğrulanmış Teknik Sınırlar (Sahte Olarak Uygulanmış Gösterilmeyecekler)

1. **Masaüstü CSS / DOM / `theme.js` Android'de Çalışmaz:**
   Spotify Android yerel (native) Kotlin + Jetpack Compose + Android View XML uygulamasıdır. WebView/CEF tabanlı Spicetify `user.css` ve `theme.js` Android'de hiçbir etki oluşturmaz.
2. **Tam Ekran Yerleşim Değişikliği (Custom Layout) Desteklenmez:**
   Mevcut `spicetify/morphe-patches` paketi yalnızca renk tablolarını, belirli hardcoded Compose sabitlerini (`ThemeComposePatch.kt`) ve `main_content` arka planını değiştirir. Şunlar mevcut yama setiyle **mümkün değildir**:
   - **Vinyl:** Çapraz iki renkli (`104deg`) split masaüstü sahnesi, etkileşimli plak/tonearm bileşeni veya alt oynatıcıdaki sol beyaz kare blok.
   - **Cupid (Aşama 2):** Masaüstü pencere çerçevesi, piksel ikon seti veya özel piksel yazı tipi enjeksiyonu.
   - **Neumorphic (Aşama 3):** Sekizgen rozetler, özel çoklu-gölgeli (dual-shadow) neumorphic buton çizimleri veya özel kavisli alt navigasyon dock'u.
   *(Bu tür yapısal UI değişiklikleri ancak hedef `9.2.4.2644` APK'sının R8 ile gizlenmiş Compose sınıflarına (`Lp/...`) özel Smali/Dex bytecode yamaları yazılarak yapılabilir ve her Spotify güncellemesinde kırılır.)*
3. **Sabit `0x80000000` Arka Plan Perdesi (Scrim):**
   `ThemeBackground.java` her arka plan görselinin üzerine sabit `%50` siyah perde (`SCRIM = 0x80000000`) çizer. Bu durum koyu temalarda (Vinyl Obsidian) okunabilirliği artırır, ancak **açık renkli** arka plan görsellerini (örneğin Cupid kremi veya Neumorphic mint yüzeyi) yarı karartır.
4. **Kısmi Hardcoded Renkler ve Koyu-Öncelikli İkonlar:**
   `ThemePatch.kt` açıklamasında açıkça belirtildiği gibi *"Some screens and hardcoded colors keep Spotify's colors"*. Spotify'ın bazı native bileşenleri, dinamik renk çıkaran tam ekran oynatıcı geçişleri ve sabit beyaz/siyah vektör ikonları açık (light) paletlerde kontrast sorunu çıkarabilir. Bu nedenle Android paletleri açık-krem/mint kullanıldığında bile okunabilirlik doğrulaması zorunludur.
5. **Türkçe Dil Desteği Sınırı:**
   Spotify Android uygulamasının kendi yerleşik metinleri sistem/Spotify dil ayarından gelir. Geliştirdiğimiz `tr-TR.json` metinleri, kendi dokümantasyonumuzda, masaüstü tema/eklenti arayüzlerinde ve gelecekte özel Morphe patch eklentisi yazılırsa onun ayar ekranlarında kullanılır; Spotify'ın desteklenmeyen yerleşik APK string'leri gelişigüzel düzenlenmez.
6. **Geliştirme Ortamı Sınırı:**
   Bu bilgisayarda `adb` ve `java` (JDK) kurulu olmadığından doğrudan APK derleme/telefona yükleme yapılmamıştır. Ayrıca kullanıcının mevcut çalışan yamalı APK ve Morphe imzalama yapılandırmasını koruma kuralı gereği Android tarafı palet + arka plan varlığı + kurulum rehberi olarak sunulur ve gerçek cihaz testi kullanıcı ile birlikte yapılır.
