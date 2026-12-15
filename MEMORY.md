# MEMORY.md — Proje Hafızası ve Oturum Kaydı

> Her yeni oturumun başında bu dosyayı oku. Onaylanmamış tasarımları onaylanmış olarak işaretleme.

## 1. Projenin Amacı
**Auraloom** (`furkantecir/Auraloom`) — Spotify'ın mevcut müzik oynatma altyapısını, kullanıcı hesabını ve temel işlevlerini koruyarak Spotify Desktop için Türkçe ve İngilizce destekli, birbirinden tamamen farklı üç görsel tema (Vinyl, Cupid, Neumorphic), kalıcı tema değiştirme motoru ve Spicetify Marketplace yayın paketi geliştirmek (Android Morphe paletleri isteğe bağlı yan paket olarak korunur).

## 2. Platformlar ve Teknolojiler
- **Desktop:** Windows 11 (`10.0.26300`), Spotify Desktop `1.3.13.2972`, Spicetify CLI `2.46.7` (`color.ini`, `user.css`, `theme.js`, Custom Apps, extension API).
- **Android:** Hedef Spotify `9.2.4.2644` (ARM64), Morphe Manager + `spicetify/morphe-patches` `v1.4.0` (`ThemePatch.kt`, `ThemeComposePatch.kt`, `ThemeBackground.java`, Android 11+ `ResourcesLoader` / Android 14+ `FabricatedOverlay`).
- **Ortak / Doğrulama:** JSON tasarım tokenları, merkezi `tr-TR.json` / `en-US.json`, Node.js doğrulama scripti (`tests/validate-project.mjs`), Headless Chrome ekran görüntüsü araçları.

## 3. Üç Temanın Tasarım Kararları
1. **THEME 01 — Vinyl (Aşama 1 — Revision 01 Yeniden Tasarım, Onay Bekliyor):**
   - **Revision 00 Reddedildi:** Standart 3 sütunlu Spotify yerleşimini koruduğu, plak kompozisyonunu dar bir alana sıkıştırdığı ve renkli kart/şerit bütünlüğünü bozduğu için kullanıcı tarafından reddedildi.
   - **Revision 01 (Hibrit Custom App + Full-Shell Tema):**
     - Renk sistemi sıkılaştırıldı: Charcoal `#131518`, Warm Cream `#E6DFD1`, destekleyici koyu griler (`#0F1114`, `#1B1E23`, `#262A31`) ve sınırlı Crimson `#C82B2B` (yalnızca küçük aktif işaretçiler/ilerleme; geniş bordo şerit ve rastgele renkli kart yok).
     - **Ana Sayfa (`desktop/custom-apps/vinyl-home`):** Tam ekran `103deg` çapraz siyah/krem bölünme, merkezde 430px anıtsal statik plak + S-kavisli metalik tonearm, sol numaralı `A Yüzü` parça listesi, sağda yatay albüm kapağı şeridi + bilgi + beyaz `Çal`/`Duraklat` hapı.
     - **Albüm Detay Sayfası:** Kopya plak sahnesi yerine 2 sütunlu mimari ayrım — sol `%39` Charcoal albüm dosyası (kapak + arkadan hafifçe çıkan statik plak kenarı) ve sağ `%61` Warm Cream editoryal parça listesi.
     - **Kompakt Pencere (`1024x700`):** 48px ince sol ray, 296px dengeli plak + 4 parça + 2 kapaklı uyarlanmış düzen.
     - **Alt Oynatıcı:** Sol saf beyaz kare blok (`←`), açılı koyu antrasit oynatıcı ve statik dalga ilerleme çubuğu, sağda açık krem nefes alanı ve sağ köşe koyu kontrol kadranı.
   - Android tarafında `[vinyl-obsidian]` ve `[vinyl-warm-slate]` paletleri + `vinyl-bg.png` korunur (`ANDROID-LIMITATIONS.md`).
2. **THEME 02 — Cupid (Aşama 2 — ONAYLANDI, Rev 3):**
   - Pembe (`#F7D9DC`), krem (`#FFF3F4`), bordo (`#542134`) ve gece erik (`#261221`) retro piksel pencere estetiği.
   - Masaüstü Custom App (`cupid-player`): özel 16-bit piksel pikap odası (`cupid-room.jpg`), piksel pembe fiyonk + kalp, çalarken beliren piksel nota/parıltılar, 22px kalın piksel tuşlar, yıldız imleçli ilerleme çubuğu ve eşlik eden `sıradaki parçalar` / `Listelerim` penceresi.
   - Masaüstü kabuk (`Cupid/user.css`): ince `48px` üst navbar, noktalı pembe kağıt zemini üzerinde retro başlıklı (`♥ cupid • koleksiyon penceresi`) hero + aksiyon çubuğu + krem parça listesi pencereleri, Polaroid çerçeveli ve pembe şapkalı kartlı sağ panel, canlı yıldız çubuklu alt oynatıcı.
   - Android: `[cupid-plum-velvet]` (`15.47:1`) & `[cupid-blush-light]` (`12.61:1`) paletleri + `cupid-bg.png` (`1080x2400`).
3. **THEME 03 — Neumorphic (Aşama 3 — ONAYLANDI, Rev 2):**
   - **Android Öncelikli:** `android/palettes/neumorphic/color.ini` (`[neumorphic-sage-light]` `11.12:1` ve arka plan uyumlu `[neumorphic-pine-night]` `13.97:1`), `theme-meta.json`, `README.tr.md` ve `1080×2400` `android/assets/neumorphic-bg.png`.
   - **Masaüstü Uyarlaması (`SMT-Neumorphic` + `neumorphic-player` Rev 2):** Cupid'in ikiz dikey pencerelerinden tamamen farklı olarak tek parça yatay yumuşak konsol (`nm-console`) — sol bölgede gömülü dairesel albüm havuzu + sekizgen rozetler + dairesel kontroller; sağ bölgede `Floating Album Cards` derinlikli 3'lü albüm kartları + 2×2 dokunsal sıra karoları + üstte 3 modlu (`Oynatıcı | Albüm Kartları | Kitaplık`) seçici; altta yüzen kapsül oynatıcı barı, sağ panelde dairesel gömülü kapak + açık adaçayı sözler kartı ve albüm sayfalarında gün ışığı alan açık adaçayı hero kartı.
   - **3'lü Canlı Tema Motoru:** `Vinyl ⇄ Cupid ⇄ Neumorphic` arası tek tıkla, müziği kesmeden animasyonlu geçiş ve `localStorage` kalıcılığı.

## 4. Referans Görsellerin Açıklamaları
1. **VinylList:** Çapraz siyah/krem bölünmüş ekran, solda numaralı tracklist ve `A side` filigranı, ortada büyük siyah plak ve metalik tonearm, sağda yatay albüm kapağı şeridi + `Album:` detayı + beyaz `Order`/`See Artwork` hapları, altta sol beyaz kare butonlu ve dalga/ilerlemeli koyu bar.
2. **Cupid Player:** Pembe piksel çerçeveli masaüstü oynatıcı penceresi; üstte kurdele + başlık + pencere kontrolleri, ortada gece penceresi önünde pikap piksel illüstrasyonu, altta kapak + parça adı + piksel geri/duraklat/ileri butonları ve yıldız imleçli ilerleme çubuğu.
3. **Floating Album Cards:** Koyu/sıcak degrade üzerinde önde net, yanlarda kademeli perspektif/gölgeli albüm kartları ve altta ortalanmış kompakt oynatıcı kapsülü.
4. **Neumorphic Player:** Mint-adaçayı yumuşak zemin üzerinde kabartmalı mobil oynatıcı çerçevesi, üstte sekizgen müzik rozeti, ortada dairesel koyu albüm alanı ve eşitleyici/enstrüman rozetleri, altta yumuşak gölgeli ileri/geri/duraklat daire butonları ve alt navigasyon dock'u.

## 5. Teknik Mimari
- `shared/`: `design-tokens/{vinyl,cupid,neumorphic}.json`, `localization/{tr-TR,en-US}.json`.
- `desktop/`: `themes/Vinyl/{color.ini,user.css,theme.js,assets/}`, `extensions/theme-switcher.js`, `scripts/{apply-theme.ps1,restore-original.ps1}`.
- `android/`: `palettes/vinyl/{color.ini,theme-meta.json,README.tr.md}`, `patches/README.md`, `assets/vinyl-bg.png`.
- Tüm detaylar `ARCHITECTURE.md` içindedir.

## 6. Android Sınırlamaları
- Masaüstü CSS/DOM/`theme.js` Android'de çalışmaz.
- `spicetify/morphe-patches v1.4.0` 16 renk rolü ve arka plan görseli (`0x80000000` sabit karartma perdeli) destekler; tam ekran yerleşimi, özel pencere çerçevesi veya sekizgen/neumorphic çizim eklemez.
- Ayrıntılar: `ANDROID-LIMITATIONS.md`.

## 7. Desktop Yapılandırması
- Kullanıcının özgün `config-xpui.ini` dosyası (`current_theme = marketplace`, `custom_apps = marketplace`, `extensions =` boş) `.backups/config-xpui.original.ini` içine güvenle yedeklendi; `Themes\marketplace` klasörüne dokunulmadı.
- Kullanıcı onayıyla `desktop/scripts/apply-theme.ps1 -Theme Vinyl` çalıştırılarak `SMT-Vinyl` (`color_scheme = vinyl`, `extensions = smt-theme-switcher.js`) canlı Spotify Desktop üzerine uygulandı; `.state/theme-state.json` kaydedildi.
- `desktop/scripts/restore-original.ps1` ile istenildiğinde özgün `marketplace` yapılandırmasına geri dönülebilir.

## 8. Spotify ve Morphe Sürümleri
- **Spotify Desktop:** `1.3.13.2972` (`1.3.12.2781` -> `03:39` otomatik güncellemesi sonrası `spicetify backup apply` ile `1.3.13.2972` sürümüne bağlandı)
- **Spicetify CLI:** `2.46.7`
- **Spotify Android Hedef:** `9.2.4.2644` (ARM64)
- **Morphe Patches:** `spicetify/morphe-patches` `v1.4.0`

## 9. Dosya Yapısı
- `shared/design-tokens/{vinyl,cupid,neumorphic}.json`
- `shared/localization/{tr-TR,en-US}.json`
- `desktop/themes/Vinyl/{color.ini,user.css,theme.js,assets/vinyl-mark.svg}`
- `desktop/themes/Cupid/{color.ini,user.css,theme.js}`
- `desktop/themes/Neumorphic/{color.ini,user.css,theme.js}`
- `desktop/custom-apps/vinyl-home/{manifest.json,style.css,index.js}`
- `desktop/custom-apps/cupid-player/{manifest.json,style.css,index.js,assets/cupid-room.jpg}`
- `desktop/custom-apps/neumorphic-player/{manifest.json,style.css,index.js}`
- `desktop/extensions/{smt-theme-bundles.js,theme-switcher.js}`
- `desktop/scripts/{build-runtime.mjs,apply-theme.ps1,restore-original.ps1}`
- `android/palettes/vinyl/{color.ini,theme-meta.json,README.tr.md}`
- `android/palettes/cupid/{color.ini,theme-meta.json,README.tr.md}`
- `android/palettes/neumorphic/{color.ini,theme-meta.json,README.tr.md}`
- `android/patches/README.md`
- `android/assets/{vinyl-bg.png,cupid-bg.png,neumorphic-bg.png}`
- `tests/{validate-project.mjs,capture-screenshots.mjs,capture-cupid-screenshots.mjs,capture-neumorphic-screenshots.mjs,preview/{vinyl-rev1-preview.html,cupid-preview.html,neumorphic-preview.html}}`
- `screenshots/`
- `ARCHITECTURE.md`, `ANDROID-LIMITATIONS.md`, `README.md`, `MEMORY.md`

## 10. Tamamlanan İşler
- **Aşama 0:** Ortam incelemesi, Spotify DOM/CSS doğrulaması, Morphe `v1.4.0` kaynak incelemesi, `ARCHITECTURE.md`, `ANDROID-LIMITATIONS.md`, `README.md`, `MEMORY.md`.
- **Aşama 1 — THEME 01 (Vinyl):** Masaüstü (`SMT-Vinyl` + `vinyl-home`, ince 48px navbar, hi-fi obsidian alt bar, işlenmiş S-tonearm, dönen plak + canlı ses dalgası), Android (`vinyl/color.ini` + `vinyl-bg.png`) — **ONAYLANDI**.
- **Aşama 2 — THEME 02 (Cupid):** Masaüstü (`SMT-Cupid` + `cupid-player`, 16-bit piksel pikap odası, retro pencere çalma listesi & sağ panel, arka plan fare piksel yıldız/kalp izi), Android (`cupid/color.ini` + `cupid-bg.png`) — **ONAYLANDI**.
- **Aşama 3 — THEME 03 (Neumorphic):** Android öncelikli (`neumorphic/color.ini` + `neumorphic-bg.png`), Masaüstü (`SMT-Neumorphic` + `neumorphic-player` tek parça yatay konsol, `Floating Album Cards`, 2×2 dokunsal sıra karoları, yüzen kapsül alt dock) — **ONAYLANDI**.
- **Aşama 4 — Son Bütünleşik Test & Final Dokümantasyon:** 3 tema arası özel geçiş animasyonlu canlı geçiş (`Vinyl ⇄ Cupid ⇄ Neumorphic`), kalıcılık, Türkçe/İngilizce eşitlik, WCAG Android kontrastları, 3 tema + geri yükleme `-DryRun` testleri ve `README.md` / `MEMORY.md` son güncellemesi — **TAMAMLANDI**.

## 11. Kullanıcı Tarafından Onaylanan Tasarımlar
- **THEME 01 — Vinyl (Desktop + Android palet):** **ONAYLANDI** (2026-12-15; 2026-12-16 cila paketi canlı doğrulandı).
- **THEME 02 — Cupid (Desktop + Android palet):** **ONAYLANDI** (2026-12-16; fare piksel izi ve özel geçiş canlı doğrulandı).
- **THEME 03 — Neumorphic (Desktop Rev 2 + Android palet):** **ONAYLANDI** (2026-12-16; tek parça yatay konsol ve özel geçiş canlı doğrulandı).

## 12. Test Sonuçları
- **`node tests/validate-project.mjs` (Revision 01 son düzenleme sonrası, çıkış kodu `0`):**
  - `tr-TR.json` ↔ `en-US.json` anahtar eşitliği, tüm tasarım token JSON'ları ve `vinyl-home/manifest.json` doğrulandı.
  - Desktop `Vinyl/color.ini` (18 anahtar) ve Android `vinyl/color.ini` (`[vinyl-obsidian]` `13.80:1`, `[vinyl-warm-slate]` `14.67:1`, 16 Morphe rolü) doğrulandı.
  - `desktop/themes/Vinyl/user.css` ve `desktop/custom-apps/vinyl-home/style.css` parantez dengesi ve `@keyframes` / sonsuz animasyon yokluğu doğrulandı.
  - `node --check` ile `theme.js`, `theme-switcher.js` ve `vinyl-home/index.js` sözdizimi doğrulandı.
- **PowerShell Kuru Test (`-DryRun`, çıkış kodu `0`):**
  - `apply-theme.ps1 -Theme Vinyl -DryRun` ve `restore-original.ps1 -DryRun` Custom App + yedekleme akışını hatasız doğruladı.
- **Tasarım Önizlemeleri (Headless Chrome, gerçek `user.css` + `vinyl-home/style.css`, örnek/mock verili — gerçek Spotify canlı testi DEĞİLDİR):**
  - `screenshots/vinyl-rev1-home-1440x900.png` (`1440x900`) — Görsel olarak incelendi ve doğrulandı.
  - `screenshots/vinyl-rev1-album-1440x900.png` (`1440x900`) — Görsel olarak incelendi ve doğrulandı.
  - `screenshots/vinyl-rev1-compact-1024x700.png` (`1024x700`) — Görsel olarak incelendi ve doğrulandı.
- **Canlı Spotify Desktop Uygulama (Revision 01.5, `apply-theme.ps1 -Theme Vinyl`, çıkış kodu `0`):**
  - Kullanıcı geri bildirimi doğrultusunda 3 canlı özellik eklendi/düzeltildi:
    1. **Plak dönüşü:** Çalarken gerçekçi `11s linear` dönüş (`vh-vinyl-spin`) ve sabit ışık yansıması (`::after`); duraklatıldığında plak tam bulunduğu açıda donar (`animation-play-state: paused`), tonearm geri çekilir. Plağa tıklamak da Çal/Duraklat tetikler.
    2. **Canlı ses dalgası animasyonu:** Alt kırmızı dalga formu çalarken tempo-duyarlı (`Spicetify.getAudioData` destekli) ritmik hareket eder; duraklatıldığında sakin konuma iner. Herhangi bir noktaya tıklayarak `Spicetify.Player.seek` çalışır.
    3. **Soldaki `A Yüzü` parça geçişi düzeltildi:** Kuyruktaki öğeler `uid` + `uri` ile saklanıp doğrudan Spotify `Player.origin.skipToNext({ uri, uid })` -> bağlam içi `play({ uri: contextUri }, {}, { skipTo })` -> `play({ uri })` zinciriyle çalınır; sol liste tıklamaları anında parça değiştirir.
  - Kullanıcının canlı Spotify görsel/işlevsel onayı bekleniyor.
- **Aşama 2 — Cupid Doğrulama & Tasarım Önizlemeleri (2026-12-15, çıkış kodu `0`):**
  - `node tests/validate-project.mjs`: `Cupid/color.ini` (18 anahtar), `Cupid/user.css` & `cupid-player/style.css`, `Cupid/theme.js` & `cupid-player/index.js` & `manifest.json`, `tr-TR.json` ↔ `en-US.json` anahtar eşitliği, Android `[cupid-plum-velvet]` (`15.47:1`, `9.04:1`, `5.29:1`) & `[cupid-blush-light]` (`12.61:1`, `8.31:1`, `6.35:1`) kontrastları ve `android/assets/cupid-bg.png` (`1080x2400`) doğrulandı.
  - `apply-theme.ps1 -Theme Cupid -DryRun` hatasız doğrulandı (canlı Vinyl kurulumuna henüz dokunulmadı).
  - Tasarım önizlemeleri (örnek verili, gerçek Cupid CSS + bileşen kodundan — canlı Spotify testi değildir): `cupid-desktop-player-1440x900.png`, `cupid-desktop-album-1440x900.png`, `cupid-desktop-compact-1024x700.png`, `cupid-android-mobile-412x915.png`.
- **Aşama 2 — Cupid Rev 3 Canlı Kurulum (2026-12-15, çıkış kodu `0`):**
  - **Üst Navbar İnceltme:** `.Root__globalNav` `48px` ince yüksekliğe indirildi, tüm ikonlardaki kalın `2px` çerçeve ve arama çubuğundaki çift kenarlık kaldırıldı, yalnızca aktif sekme sarı çerçeve alır; `Tema: Cupid` + `⇄` butonları `28px` ince kapsüle alındı.
  - **Çalma Listesi / Albüm Sayfası Yeniden Tasarımı:** Noktalı pastel pembe zemin, üstünde pembe retro başlık şeritli (`♥ cupid • koleksiyon penceresi`) yıldızlı erik hero penceresi, yüzen pembe aksiyon araç çubuğu ve çerçeveli krem parça listesi penceresi eklendi.
  - **Sağ Panel (`Şu An Çalıyor`) Yeniden Tasarımı:** Noktalı erik zemin, üstte pembe retro başlık çubuğu (`.main-nowPlayingView-headerContainerV2` & `headerWrapper`), Polaroid piksel çerçeveli kapak (`.main-nowPlayingView-coverArtContainer`), pembe bilgi plaketi (`.main-nowPlayingView-contextItemInfo`) ve üstü pembe şapkalı retro pencere kartları (`.main-nowPlayingView-section`) + piksel butonlar eklendi.
  - **Alt Oynatıcı Cilası:** Oynat/Duraklat butonundaki beyaz taşma temizlendi ve sağ taraftaki ses/sıra/sözler ikonları net krem-pembe tona yükseltildi.
  - Canlı Spotify `1.3.13.2972` üzerine `apply-theme.ps1 -Theme Cupid` ile kuruldu; kullanıcı tarafından onaylandı.
- **Aşama 3 — Neumorphic Doğrulama, Önizleme & Canlı Kurulum (2026-12-16, çıkış kodu `0`):**
  - `node desktop/scripts/build-runtime.mjs` (`197,580` byte, 3 tema: `vinyl`, `cupid`, `neumorphic`).
  - `node tests/validate-project.mjs`: Tüm JSON/i18n eşitliği, Desktop `color.ini` (3 tema), Android WCAG kontrastları (`[neumorphic-sage-light]` `11.12:1` / `6.49:1` / `5.94:1`; `[neumorphic-pine-night]` `13.97:1` / `7.65:1` / `6.48:1`), CSS parantez & sonsuz-animasyon yokluğu, JS sözdizimi ve 3 adet `1080×2400` PNG doğrulandı.
  - 4 tasarım önizlemesi (`neumorphic-android-mobile-412x915.png`, `neumorphic-desktop-player-1440x900.png`, `neumorphic-desktop-album-1440x900.png`, `neumorphic-desktop-compact-1024x700.png`) üretildi ve görsel olarak incelendi (örnek verili önizleme, canlı cihaz/Spotify görüntüsü değildir).
  - Canlı Spotify `1.3.13.2972` üzerine `apply-theme.ps1 -Theme Neumorphic` ile kuruldu (`custom_apps = cupid-player|marketplace|neumorphic-player|vinyl-home`).
- **3 Tema Ortak Cila & Özel Geçiş Paketi (2026-12-16, çıkış kodu `0`):**
  - Üst bardaki `Tema: ...` yazı etiketi kaldırıldı; yalnızca temiz `⇄` ikonu (sol tık: sonraki tema, sağ tık / `Shift+Tık`: Türkçe Tema & Dil Seçici) bırakıldı ve bildirim baloncukları (toast) okunaklı hale getirildi.
  - 3 temaya özel sinematik geçiş animasyonu eklendi: **Vinyl** (çapraz siyah/krem perde + dönen plak), **Cupid** (6 şeritli 16-bit piksel perde + piksel kalp & yıldızlar), **Neumorphic** (mint-adaçayı dairesel kabartma dalgası + müzik arması).
  - **Vinyl Yenileme:** İnce `48px` üst navbar, hi-fi mat obsidian alt bar (sert beyaz kare ve kırık krem üçgen kaldırıldı, dalga formu yukarı dengelendi) ve ince tel yerine işlenmiş fırçalanmış alüminyum + karşı ağırlıklı + headshell/kartuşlu S-Tonearm yapıldı.
  - **Cupid Fare İzi:** Cupid arka plan zemininde fare gezdirirken (pencerelerin dışında, buton/metin engellemeden) 8-bit piksel yıldız ve pembe piksel kalp izi eklendi.
  - `build-runtime.mjs` (`200,217` byte), `validate-project.mjs` ve `apply-theme.ps1 -Theme Vinyl` hatasız tamamlandı; kullanıcı canlı Spotify üzerinde tüm 3 temayı onayladı.
- **Aşama 4 — Son Bütünleşik Doğrulama (2026-12-16, çıkış kodu `0`):**
  - `node tests/validate-project.mjs`: 3 Masaüstü tema, 3 Custom App, 6 Android Morphe WCAG paleti, 3 adet `1080×2400` PNG ve `tr-TR` ↔ `en-US` anahtar eşitliği eksiksiz geçti.
  - `apply-theme.ps1 -Theme Vinyl|Cupid|Neumorphic -DryRun` ve `restore-original.ps1 -DryRun`: Tüm 4 senaryo hatasız doğrulandı (`marketplace` korunur).
  - **Ek Özellik Paketi (2026-12-16, çıkış kodu `0`):**
    1. **Temaya Özel Tam Ekran Şarkı Sözleri (Lyrics):** Vinyl (editoryal koyu obsidian + sıcak krem aktif satır), Cupid (yıldızlı noktalı gece erik + altın sarı aktif satır), Neumorphic (gün ışığı adaçayı + yüksek kontrastlı koyu ardıç aktif satır + sağ panel sözler kontrast düzeltmesi).
    2. **Klavye Kısayolları:** `Alt + T` (sonraki temaya özel geçiş animasyonuyla geçer), `Shift + Alt + T` (Tema & Dil Seçici modalını açar; input/arama odaklarında devre dışı).
    3. **Cupid Pikap Parıltısı:** Çalarken 16-bit pikap plağı üzerinde dönen yumuşak ışık halesi, ek piksel kalp notası ve pencere parıltısı (duraklatınca durur).
    4. **Android Tek-Paket Aktarım Scripti:** `android/export-android-pack.ps1` -> `dist/android-pack/` ve `dist/android-pack.zip` (`290,795` byte, 3 tema `color.ini` + `1080×2400` arka planlar + `TELEFONA-KURULUM.txt` + `ANDROID-LIMITATIONS.md`).
  - **GitHub & Spicetify Marketplace Yayın Paketi (`furkantecir/Auraloom`, 2026-12-16, çıkış kodu `0`):**
    - Kök `manifest.json` (3 temalı resmi Spicetify Marketplace dizi şeması — `Auraloom — Vinyl`, `Auraloom — Cupid`, `Auraloom — Neumorphic`), `.gitignore` ve `LICENSE` (MIT) eklendi.
    - Kullanıcının canlı Full-HD ekran görüntüleri (`Screenshot_1/2/3.png`) `assets/previews/{neumorphic,vinyl,cupid}-live.png` olarak düzenlendi.
    - `README.md` İngilizce + Türkçe çift dilli, ızgara ekran görüntüsü galerili ve Marketplace + tam paket kurulum rehberli olarak yeniden yazıldı.
    - Neumorphic temada Marketplace kart etiketlerindeki koyu-üstüne-koyu metin kontrastı düzeltildi ve canlı Spotify'a uygulandı.
  - Not: Android gerçek cihaz testi PC'de `adb`/JDK bulunmadığından otomatik koşulmadı; manuel Morphe içe aktarma paketi `dist/android-pack.zip` olarak hazırdır.

## 13. Bilinen Hatalar ve Eksikler
- Bilgisayarda `adb` ve `java` (JDK) bulunmadığı için Android tarafı gerçek cihaza otomatik yüklenemez; kullanıcı Morphe Spicetify ayarlarından manuel içe aktarır (`ANDROID-LIMITATIONS.md`).

## 14. Bekleyen Görevler
- Masaüstü 3 tema + canlı geçiş motoru ve Android Morphe paketleri tamamlandı ve onaylandı.
- İsteğe bağlı: Kullanıcı dilerse telefonundaki yamalı Spotify Android'de `android/palettes/{vinyl,cupid,neumorphic}/color.ini` dosyalarını manuel deneyebilir ve isterse proje için nihai marka/ürün adını belirleyebilir.

## 15. Sonraki Oturumun Başlangıç Noktası
Tüm 4 aşama tamamlandı. Yeni bir istek, Android gerçek cihaz geri bildirimi, Spotify sürüm güncellemesi sonrası bakım veya marka/ürün adı tanımlaması geldiğinde buradan devam et.
