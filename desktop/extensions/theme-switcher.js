/* AURALOOM — Spotify Çoklu Tema Motoru ve Anlık Tema Seçici (Spicetify Extension)
 *  - Yeniden başlatmadan, müziği kesmeden tek tıkla Vinyl <-> Cupid geçişi
 *  - Akıcı geçiş animasyonu (perde + tema rozeti + yumuşak açılış)
 *  - Alt oynatıcı widget yönetimi (Vinyl canlı kırmızı dalga <-> Cupid yıldız çubuğu)
 *  - Kalıcı tema ve Türkçe/İngilizce dil saklama (localStorage)
 */
(function initLiveMultiThemeEngine() {
  "use strict";

  window.__SMT_ENGINE_ACTIVE = true;

  var STORAGE_ACTIVE_THEME = "smt:activeTheme";
  var STORAGE_LOCALE = "smt:locale";
  var SESSION_BOOT_ROUTED = "smt:bootRouted";
  var READY_THEMES = ["vinyl", "cupid", "neumorphic"];

  var WAVE_PROFILE = [
    26, 40, 30, 56, 78, 48, 92, 62, 36, 54, 86, 58, 42, 30, 68, 94,
    50, 34, 62, 46, 28, 40, 74, 88, 54, 34, 48, 70, 96, 58, 42, 26,
    50, 64, 38, 26, 46, 62, 36, 26, 40, 30
  ];

  var PIXEL_STAR_SVG =
    '<svg viewBox="0 0 16 16" width="17" height="17" shape-rendering="crispEdges">' +
    '<rect x="7" y="1" width="2" height="2" fill="#542134"/>' +
    '<rect x="6" y="3" width="4" height="2" fill="#542134"/>' +
    '<rect x="1" y="5" width="14" height="3" fill="#542134"/>' +
    '<rect x="3" y="8" width="10" height="2" fill="#542134"/>' +
    '<rect x="2" y="10" width="5" height="3" fill="#542134"/>' +
    '<rect x="9" y="10" width="5" height="3" fill="#542134"/>' +
    '<rect x="7" y="2" width="2" height="3" fill="#F6DC78"/>' +
    '<rect x="2" y="6" width="12" height="2" fill="#F6DC78"/>' +
    '<rect x="4" y="8" width="8" height="2" fill="#F6DC78"/>' +
    '<rect x="3" y="10" width="3" height="2" fill="#F6DC78"/>' +
    '<rect x="10" y="10" width="3" height="2" fill="#F6DC78"/>' +
    '</svg>';

  var DICT = {
    "tr-TR": {
      switcherButton: "Tema",
      quickSwitchTip: "Temayı Değiştir (Vinyl ⇄ Cupid ⇄ Neumorphic)",
      switcherTitle: "Tema Seçici",
      activeThemeLabel: "Aktif Tema",
      languageLabel: "Dil",
      persistenceNotice: "Tema değiştirildi ve kalıcı olarak kaydedildi.",
      switchingTo: "Temasına Geçiliyor...",
      restoreHint: "Özgün Marketplace kurulumuna dönmek için PowerShell komutu:",
      close: "Kapat",
      activeBadge: "Aktif",
      switchBtn: "Geç",
      plannedBadge: "Yakında",
      themes: [
        { id: "vinyl", name: "Vinyl", desc: "Siyah ve sıcak krem kontrastı, dönen plak sahnesi ve canlı ses dalgası.", status: "ready" },
        { id: "cupid", name: "Cupid", desc: "Pembe, krem ve bordo retro piksel oynatıcı penceresi ve yıldız çubuğu.", status: "ready" },
        { id: "neumorphic", name: "Neumorphic", desc: "Mint ve adaçayı yumuşak yüzeyler, gömülü dairesel albüm ve dokunsal kontroller.", status: "ready" }
      ]
    },
    "en-US": {
      switcherButton: "Theme",
      quickSwitchTip: "Switch Theme (Vinyl ⇄ Cupid ⇄ Neumorphic)",
      switcherTitle: "Theme Switcher",
      activeThemeLabel: "Active Theme",
      languageLabel: "Language",
      persistenceNotice: "Theme switched and saved permanently.",
      switchingTo: "Switching Theme...",
      restoreHint: "PowerShell command to restore original Marketplace setup:",
      close: "Close",
      activeBadge: "Active",
      switchBtn: "Switch",
      plannedBadge: "Planned",
      themes: [
        { id: "vinyl", name: "Vinyl", desc: "Obsidian black and warm cream contrast with spinning vinyl and live audio wave.", status: "ready" },
        { id: "cupid", name: "Cupid", desc: "Pink, cream, and burgundy retro pixel player window and star progress bar.", status: "ready" },
        { id: "neumorphic", name: "Neumorphic", desc: "Mint and sage soft surfaces with recessed circular artwork and tactile controls.", status: "ready" }
      ]
    }
  };

  var runtime = {
    currentTheme: "vinyl",
    switching: false,
    litCount: 0,
    audioEnergy: 1.0,
    phase: 0,
    lastFrameTs: 0,
    rafId: 0,
    lastTrackUri: ""
  };

  function getLocale() {
    try {
      var val = window.localStorage.getItem(STORAGE_LOCALE);
      if (val && DICT[val]) return val;
    } catch (_err) {}
    return "tr-TR";
  }

  function setLocale(next) {
    if (!DICT[next]) return;
    try { window.localStorage.setItem(STORAGE_LOCALE, next); } catch (_err) {}
    window.dispatchEvent(new CustomEvent("smt:locale-changed", { detail: { locale: next } }));
    updateTriggerUI();
  }

  function getSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_ACTIVE_THEME);
      if (saved && READY_THEMES.indexOf(saved) >= 0) return saved;
    } catch (_err) {}
    try {
      var cfg = window.Spicetify && Spicetify.Config && Spicetify.Config.current_theme;
      if (typeof cfg === "string") {
        var low = cfg.toLowerCase();
        if (low.indexOf("neumorphic") >= 0) return "neumorphic";
        if (low.indexOf("cupid") >= 0) return "cupid";
      }
    } catch (_err2) {}
    return "vinyl";
  }

  function fmt(ms) {
    if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.formatTime === "function") {
      return Spicetify.Player.formatTime(ms || 0);
    }
    var s = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function isPlaying() {
    try {
      return !!(window.Spicetify && Spicetify.Player && typeof Spicetify.Player.isPlaying === "function" && Spicetify.Player.isPlaying());
    } catch (_err) {
      return false;
    }
  }

  /* ---------- Temaya Ozel Sinematik Gecis & Cupid Piksel Fare Izi Stilleri ---------- */
  function ensureEngineBaseCss() {
    if (document.getElementById("smt-engine-base-css")) return;
    var st = document.createElement("style");
    st.id = "smt-engine-base-css";
    st.textContent =
      ".smt-top-controls{display:inline-flex;align-items:center;gap:6px;margin-right:6px;}" +
      ".smt-quick-toggle{width:30px;height:30px;border-radius:8px;border:1.5px solid rgba(255,255,255,0.22);" +
      "background:rgba(255,255,255,0.08);color:#f2ede4;font-size:13px;font-weight:700;cursor:pointer;" +
      "display:inline-flex;align-items:center;justify-content:center;transition:transform 220ms cubic-bezier(0.22,1,0.36,1),border-color 180ms ease,background-color 180ms ease;}" +
      ".smt-quick-toggle:hover{transform:rotate(180deg);border-color:#f6dc78;background:rgba(255,255,255,0.16);}" +
      /* Bildirim baloncuklari (toast) her temada net okunabilir */
      ".notistack-SnackbarContainer div[role='alert'],.SnackbarItem-wrappedRoot div[role='alert']{background:#1c2026 !important;color:#f5f0e8 !important;border:1px solid rgba(255,255,255,0.16) !important;box-shadow:0 12px 28px rgba(0,0,0,0.4) !important;}" +
      /* Gecis Katmani Ana Kabi */
      "#smt-theme-transition{position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden;opacity:0;}" +
      "#smt-theme-transition.smt-tr-active{opacity:1;}" +
      /* 1) VINYL: Capraz Siyah/Krem Mimari Perde + Donen Plak Silueti */
      ".smt-v-left,.smt-v-right{position:absolute;inset:0;transition:transform 320ms cubic-bezier(0.76,0,0.24,1);}" +
      ".smt-v-left{background:#131518;clip-path:polygon(0 0,56% 0,46% 100%,0 100%);transform:translateX(-105%);}" +
      ".smt-v-right{background:#e6dfd1;clip-path:polygon(55.5% 0,100% 0,100% 100%,45.5% 100%);transform:translateX(105%);}" +
      "#smt-theme-transition.smt-tr-in .smt-v-left,#smt-theme-transition.smt-tr-in .smt-v-right{transform:translateX(0);}" +
      "#smt-theme-transition.smt-tr-out .smt-v-left{transform:translateX(-108%);}" +
      "#smt-theme-transition.smt-tr-out .smt-v-right{transform:translateX(108%);}" +
      ".smt-v-disc-wrap{position:absolute;top:50%;left:50%;width:184px;height:184px;margin:-92px 0 0 -92px;border-radius:50%;" +
      "background:repeating-radial-gradient(circle at center,#0d0e11 0 3px,#1a1d23 3px 5px);border:2px solid rgba(230,223,209,0.28);" +
      "box-shadow:0 24px 60px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;" +
      "opacity:0;transform:scale(0.55) rotate(-70deg);transition:transform 340ms cubic-bezier(0.22,1,0.36,1),opacity 220ms ease;}" +
      ".smt-v-disc-core{width:54px;height:54px;border-radius:50%;background:#c82b2b;border:5px solid #131518;display:flex;align-items:center;justify-content:center;}" +
      ".smt-v-disc-core::after{content:'';width:9px;height:9px;border-radius:50%;background:#e6dfd1;}" +
      "#smt-theme-transition.smt-tr-in .smt-v-disc-wrap{opacity:1;transform:scale(1) rotate(25deg);}" +
      "#smt-theme-transition.smt-tr-out .smt-v-disc-wrap{opacity:0;transform:scale(1.18) rotate(120deg);}" +
      /* 2) CUPID: 16-bit Retro Piksel Serit Perdesi + Piksel Kalp & Yildizlar */
      ".smt-c-bands{position:absolute;inset:0;display:grid;grid-template-rows:repeat(6,1fr);}" +
      ".smt-c-band{transform:translateX(-102%);transition:transform 260ms cubic-bezier(0.2,0.88,0.3,1);}" +
      ".smt-c-band:nth-child(even){transform:translateX(102%);}" +
      "#smt-theme-transition.smt-tr-in .smt-c-band{transform:translateX(0);}" +
      "#smt-theme-transition.smt-tr-out .smt-c-band{transform:translateX(105%);}" +
      "#smt-theme-transition.smt-tr-out .smt-c-band:nth-child(even){transform:translateX(-105%);}" +
      ".smt-c-emblem{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(0.4);opacity:0;" +
      "transition:transform 260ms cubic-bezier(0.34,1.56,0.64,1),opacity 180ms ease;filter:drop-shadow(0 8px 0 rgba(20,6,16,0.45));}" +
      "#smt-theme-transition.smt-tr-in .smt-c-emblem{opacity:1;transform:translate(-50%,-50%) scale(1);}" +
      "#smt-theme-transition.smt-tr-out .smt-c-emblem{opacity:0;transform:translate(-50%,-50%) scale(1.25);}" +
      /* 3) NEUMORPHIC: Yumusak Mint-Adacayi Dairesel Kabartma Dalgasi + Sekizgen Arma */
      ".smt-n-veil{position:absolute;inset:0;background:radial-gradient(circle at center,#e5eee9 0%,#d6e0dc 62%,#c8d5d0 100%);" +
      "clip-path:circle(0% at 50% 50%);transition:clip-path 360ms cubic-bezier(0.22,1,0.36,1),opacity 260ms ease;}" +
      "#smt-theme-transition.smt-tr-in .smt-n-veil{clip-path:circle(90% at 50% 50%);opacity:1;}" +
      "#smt-theme-transition.smt-tr-out .smt-n-veil{clip-path:circle(105% at 50% 50%);opacity:0;}" +
      ".smt-n-ring{position:absolute;top:50%;left:50%;width:168px;height:168px;margin:-84px 0 0 -84px;border-radius:50%;" +
      "background:#d6e0dc;box-shadow:-12px -12px 26px rgba(248,253,251,0.92),14px 14px 28px rgba(136,154,147,0.48);" +
      "display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(0.6);" +
      "transition:transform 320ms cubic-bezier(0.22,1,0.36,1),opacity 220ms ease;}" +
      ".smt-n-inner{width:116px;height:116px;border-radius:50%;background:#d6e0dc;" +
      "box-shadow:inset 6px 6px 14px rgba(136,154,147,0.46),inset -6px -6px 14px rgba(248,253,251,0.92);" +
      "display:flex;align-items:center;justify-content:center;color:#43665c;}" +
      "#smt-theme-transition.smt-tr-in .smt-n-ring{opacity:1;transform:scale(1);}" +
      "#smt-theme-transition.smt-tr-out .smt-n-ring{opacity:0;transform:scale(1.16);}" +
      /* Cupid Arka Plan Fare Piksel Izi (Yildiz & Kalp) */
      ".cp-cursor-spark{position:fixed;pointer-events:none;z-index:9998;will-change:transform,opacity;" +
      "transition:transform 640ms cubic-bezier(0.18,0.82,0.32,1),opacity 640ms ease-out;}" +
      /* Vinyl Calarken Kapak Yanindaki Plak & Alt Mini Plak Donusu */
      "@keyframes smt-vinyl-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" +
      "html[data-smt-theme='vinyl'] .main-entityHeader-imageContainer:not(:has(.main-entityHeader-circle))::after{animation:smt-vinyl-spin 8.5s linear infinite;animation-play-state:paused;}" +
      "html[data-smt-theme='vinyl'] body.v-is-playing .main-entityHeader-imageContainer:not(:has(.main-entityHeader-circle))::after{animation-play-state:running;}";
    document.head.appendChild(st);
  }

  /* ---------- Aktif Tema CSS Enjeksiyonu ---------- */
  function applyThemeStylesheet(themeId) {
    var bundles = window.__SMT_THEMES || {};
    var bundle = bundles[themeId];
    if (!bundle) return;

    // Statik Spicetify user.css / colors.css baglantilarini devre disi birak ki cakisma olmasin
    var staticLinks = document.querySelectorAll("link.userCSS");
    for (var i = 0; i < staticLinks.length; i++) {
      staticLinks[i].disabled = true;
    }

    var tag = document.getElementById("smt-dynamic-theme-css");
    if (!tag) {
      tag = document.createElement("style");
      tag.id = "smt-dynamic-theme-css";
      document.head.appendChild(tag);
    }
    tag.textContent = bundle.css;
    document.documentElement.setAttribute("data-smt-theme", themeId);
  }

  /* ---------- Alt Oynatici Widget Degisimi (Vinyl <-> Cupid <-> Neumorphic) ---------- */
  function clearBottomWidgets() {
    var ids = ["v-live-wave-host", "cp-live-star-host", "nm-live-bar-host"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) el.remove();
    }
    var sels = [".v-player-back-square", ".v-live-dial-btn", ".cp-player-heart-square", ".nm-player-note-square"];
    for (var j = 0; j < sels.length; j++) {
      var found = document.querySelectorAll(sels[j]);
      for (var k = 0; k < found.length; k++) found[k].remove();
    }
    document.body.classList.remove("v-has-live-wave", "cp-has-star-bar", "nm-has-live-bar", "v-is-playing");
  }

  function refreshTrackTempo() {
    try {
      var uri = window.Spicetify && Spicetify.Player && Spicetify.Player.data && Spicetify.Player.data.item && Spicetify.Player.data.item.uri;
      if (!uri || uri === runtime.lastTrackUri) return;
      runtime.lastTrackUri = uri;
      runtime.audioEnergy = 1.0;
      if (typeof Spicetify.getAudioData === "function") {
        Spicetify.getAudioData(uri).then(function (audio) {
          if (audio && audio.track && audio.track.tempo) {
            runtime.audioEnergy = Math.max(0.75, Math.min(1.45, Number(audio.track.tempo) / 115));
          }
        }).catch(function () {});
      }
    } catch (_err) {}
  }

  function updateBottomProgress() {
    if (!window.Spicetify || !Spicetify.Player) return;
    var pct = 0;
    var elapsed = 0;
    var duration = 0;
    try {
      pct = Math.max(0, Math.min(1, Number(Spicetify.Player.getProgressPercent()) || 0));
      elapsed = Number(Spicetify.Player.getProgress()) || 0;
      duration = Number(Spicetify.Player.getDuration()) || 0;
    } catch (_err) {}

    var playing = isPlaying();
    document.body.classList.toggle("v-is-playing", playing);

    if (runtime.currentTheme === "vinyl") {
      var host = document.getElementById("v-live-wave-host");
      if (!host) return;
      var tS = host.querySelector(".v-live-time-start");
      var tE = host.querySelector(".v-live-time-end");
      if (tS) tS.textContent = fmt(elapsed);
      if (tE) tE.textContent = fmt(duration);
      var bars = host.querySelectorAll(".v-live-wave-bar");
      var lit = Math.round(pct * bars.length);
      runtime.litCount = lit;
      for (var i = 0; i < bars.length; i++) {
        bars[i].classList.toggle("v-is-played", i < lit);
        bars[i].classList.toggle("v-is-head", playing && i === Math.max(0, lit - 1));
        if (!playing) bars[i].style.transform = "scaleY(0.55)";
      }
      refreshTrackTempo();
    } else if (runtime.currentTheme === "cupid") {
      var cHost = document.getElementById("cp-live-star-host");
      if (!cHost) return;
      var cS = cHost.querySelector(".cp-live-star-start");
      var cE = cHost.querySelector(".cp-live-star-end");
      var cF = cHost.querySelector(".cp-live-star-fill");
      var cT = cHost.querySelector(".cp-live-star-thumb");
      if (cS) cS.textContent = fmt(elapsed);
      if (cE) cE.textContent = fmt(duration);
      if (cF) cF.style.width = (pct * 100).toFixed(2) + "%";
      if (cT) cT.style.left = (pct * 100).toFixed(2) + "%";
    } else if (runtime.currentTheme === "neumorphic") {
      var nHost = document.getElementById("nm-live-bar-host");
      if (!nHost) return;
      var nS = nHost.querySelector(".nm-live-start");
      var nE = nHost.querySelector(".nm-live-end");
      var nF = nHost.querySelector(".nm-live-fill");
      if (nS) nS.textContent = fmt(elapsed);
      if (nE) nE.textContent = fmt(duration);
      if (nF) nF.style.width = (pct * 100).toFixed(2) + "%";
    }
  }

  function animateWaveLoop(ts) {
    runtime.rafId = window.requestAnimationFrame(animateWaveLoop);
    if (runtime.currentTheme !== "vinyl") return;
    if (ts - runtime.lastFrameTs < 75) return;
    runtime.lastFrameTs = ts;

    var host = document.getElementById("v-live-wave-host");
    if (!host) return;
    var playing = isPlaying();
    document.body.classList.toggle("v-is-playing", playing);
    if (!playing) return;

    var bars = host.querySelectorAll(".v-live-wave-bar");
    if (!bars.length) return;
    runtime.phase += 0.38 * runtime.audioEnergy;
    var head = Math.max(0, runtime.litCount - 1);

    for (var i = 0; i < bars.length; i++) {
      var dist = Math.abs(i - head);
      var boost = dist <= 4 ? (1.35 - dist * 0.1) : (i < runtime.litCount ? 1.05 : 0.72);
      var w = 0.76 + (Math.sin(runtime.phase + i * 0.62) * 0.24 + Math.cos(runtime.phase * 1.45 - i * 0.37) * 0.18 + Math.sin(runtime.phase * 0.75 + i * 1.15) * 0.12) * boost;
      bars[i].style.transform = "scaleY(" + Math.max(0.28, Math.min(1.48, w)).toFixed(3) + ")";
    }
  }

  function mountBottomWidgetsForTheme(themeId) {
    var bar = document.querySelector(".main-nowPlayingBar-nowPlayingBar");
    var center = document.querySelector(".main-nowPlayingBar-center .player-controls");
    var right = document.querySelector(".main-nowPlayingBar-right");
    if (!bar || !center) return;

    if (themeId === "vinyl") {
      if (!bar.querySelector(".v-player-back-square")) {
        var sq = document.createElement("button");
        sq.type = "button";
        sq.className = "v-player-back-square";
        sq.title = "Plak Ana Sayfası / Geri";
        sq.textContent = "←";
        sq.addEventListener("click", function () {
          var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
          if (!hist) return;
          if (hist.location && hist.location.pathname === "/vinyl-home") hist.push("/");
          else hist.push("/vinyl-home");
        });
        bar.insertBefore(sq, bar.firstChild);
      }
      if (right && !right.querySelector(".v-live-dial-btn")) {
        var dial = document.createElement("button");
        dial.type = "button";
        dial.className = "v-live-dial-btn";
        dial.title = "Plak Görünümü";
        dial.innerHTML = '<span class="v-live-dial-dot"></span>';
        dial.addEventListener("click", function () {
          var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
          if (hist) hist.push("/vinyl-home");
        });
        right.appendChild(dial);
      }
      if (!document.getElementById("v-live-wave-host")) {
        var host = document.createElement("div");
        host.id = "v-live-wave-host";
        host.className = "v-live-wave-host";
        var sEl = document.createElement("span");
        sEl.className = "v-live-time v-live-time-start";
        sEl.textContent = "0:00";
        var barsWrap = document.createElement("div");
        barsWrap.className = "v-live-wave-bars";
        barsWrap.title = "İlerletmek için tıklayın";
        for (var i = 0; i < WAVE_PROFILE.length; i++) {
          var b = document.createElement("span");
          b.className = "v-live-wave-bar";
          b.style.height = WAVE_PROFILE[i] + "%";
          barsWrap.appendChild(b);
        }
        barsWrap.addEventListener("click", function (ev) {
          if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
          var r = barsWrap.getBoundingClientRect();
          if (!r.width) return;
          Spicetify.Player.seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)));
          updateBottomProgress();
        });
        var eEl = document.createElement("span");
        eEl.className = "v-live-time v-live-time-end";
        eEl.textContent = "0:00";
        eEl.style.textAlign = "right";
        host.appendChild(sEl);
        host.appendChild(barsWrap);
        host.appendChild(eEl);
        center.appendChild(host);
        document.body.classList.add("v-has-live-wave");
      }
      if (!runtime.rafId) runtime.rafId = window.requestAnimationFrame(animateWaveLoop);
    } else if (themeId === "cupid") {
      if (!bar.querySelector(".cp-player-heart-square")) {
        var hq = document.createElement("button");
        hq.type = "button";
        hq.className = "cp-player-heart-square";
        hq.title = "Cupid Oynatıcı";
        hq.textContent = "♥";
        hq.addEventListener("click", function () {
          var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
          if (!hist) return;
          if (hist.location && hist.location.pathname === "/cupid-player") hist.push("/");
          else hist.push("/cupid-player");
        });
        bar.insertBefore(hq, bar.firstChild);
      }
      if (!document.getElementById("cp-live-star-host")) {
        var cHost = document.createElement("div");
        cHost.id = "cp-live-star-host";
        cHost.className = "cp-live-star-host";
        cHost.innerHTML =
          '<span class="cp-live-star-time cp-live-star-start">0:00</span>' +
          '<div class="cp-live-star-track" title="İlerletmek için tıklayın">' +
          '  <div class="cp-live-star-fill"></div>' +
          '  <span class="cp-live-star-thumb">' + PIXEL_STAR_SVG + '</span>' +
          '</div>' +
          '<span class="cp-live-star-time cp-live-star-end" style="text-align:right;">0:00</span>';
        var trk = cHost.querySelector(".cp-live-star-track");
        trk.addEventListener("click", function (ev) {
          if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
          var r = trk.getBoundingClientRect();
          if (!r.width) return;
          Spicetify.Player.seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)));
          updateBottomProgress();
        });
        center.appendChild(cHost);
        document.body.classList.add("cp-has-star-bar");
      }
    } else if (themeId === "neumorphic") {
      if (!bar.querySelector(".nm-player-note-square")) {
        var nq = document.createElement("button");
        nq.type = "button";
        nq.className = "nm-player-note-square";
        nq.title = "Neumorphic Oynatıcı";
        nq.textContent = "♪";
        nq.addEventListener("click", function () {
          var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
          if (!hist) return;
          if (hist.location && hist.location.pathname === "/neumorphic-player") hist.push("/");
          else hist.push("/neumorphic-player");
        });
        bar.insertBefore(nq, bar.firstChild);
      }
      if (!document.getElementById("nm-live-bar-host")) {
        var nHost = document.createElement("div");
        nHost.id = "nm-live-bar-host";
        nHost.className = "nm-live-bar-host";
        nHost.innerHTML =
          '<span class="nm-live-time nm-live-start">0:00</span>' +
          '<div class="nm-live-track" title="İlerletmek için tıklayın"><div class="nm-live-fill"></div></div>' +
          '<span class="nm-live-time nm-live-end" style="text-align:right;">0:00</span>';
        var nTrk = nHost.querySelector(".nm-live-track");
        nTrk.addEventListener("click", function (ev) {
          if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
          var r = nTrk.getBoundingClientRect();
          if (!r.width) return;
          Spicetify.Player.seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)));
          updateBottomProgress();
        });
        center.appendChild(nHost);
        document.body.classList.add("nm-has-live-bar");
      }
    }
    updateBottomProgress();
  }

  /* ---------- Akici Animasyonlu Canli Tema Gecisi ---------- */
  function switchThemeLive(nextId, withAnimation) {
    if (READY_THEMES.indexOf(nextId) < 0) return;
    if (runtime.switching) return;

    var bundles = window.__SMT_THEMES || {};
    var bundle = bundles[nextId];
    var loc = DICT[getLocale()];

    function commitTheme() {
      runtime.currentTheme = nextId;
      try { window.localStorage.setItem(STORAGE_ACTIVE_THEME, nextId); } catch (_err) {}
      applyThemeStylesheet(nextId);
      clearBottomWidgets();
      mountBottomWidgetsForTheme(nextId);
      updateTriggerUI();

      // Eger kullanici baska bir tema Custom App'indeyse veya ana sayfadaysa yeni temaya yonlendir
      try {
        var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
        if (hist && hist.location && bundle && bundle.route) {
          var p = hist.location.pathname || "/";
          if (p === "/" || p === "/vinyl-home" || p === "/cupid-player" || p === "/neumorphic-player") {
            if (p !== bundle.route) hist.push(bundle.route);
          }
        }
      } catch (_err2) {}
    }

    if (!withAnimation || !bundle) {
      commitTheme();
      return;
    }

    runtime.switching = true;
    closeModal();

    var overlay = document.getElementById("smt-theme-transition");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "smt-theme-transition";
      document.body.appendChild(overlay);
    }

    overlay.className = "";
    overlay.style.background = "transparent";

    if (nextId === "vinyl") {
      overlay.innerHTML =
        '<div class="smt-v-left"></div>' +
        '<div class="smt-v-right"></div>' +
        '<div class="smt-v-disc-wrap"><div class="smt-v-disc-core"></div></div>';
    } else if (nextId === "cupid") {
      var bandColors = ["#261221", "#381c30", "#f7d9dc", "#f7d9dc", "#381c30", "#261221"];
      var bandsHtml = "";
      for (var bi = 0; bi < bandColors.length; bi++) {
        bandsHtml += '<div class="smt-c-band" style="background:' + bandColors[bi] + ';transition-delay:' + (bi * 24) + 'ms;"></div>';
      }
      overlay.innerHTML =
        '<div class="smt-c-bands">' + bandsHtml + '</div>' +
        '<div class="smt-c-emblem">' +
        '  <svg viewBox="0 0 64 48" width="128" height="96" shape-rendering="crispEdges">' +
        '    <rect x="6" y="8" width="2" height="6" fill="#F6DC78"/><rect x="4" y="10" width="6" height="2" fill="#F6DC78"/>' +
        '    <rect x="56" y="12" width="2" height="6" fill="#F6DC78"/><rect x="54" y="14" width="6" height="2" fill="#F6DC78"/>' +
        '    <rect x="10" y="34" width="2" height="4" fill="#FCEBEC"/><rect x="9" y="35" width="4" height="2" fill="#FCEBEC"/>' +
        '    <rect x="50" y="32" width="2" height="4" fill="#F6DC78"/><rect x="49" y="33" width="4" height="2" fill="#F6DC78"/>' +
        '    <path d="M21 8h8v2h6V8h8v2h3v11h-3v4h-3v4h-4v4h-3v3h-2v-3h-3v-4h-4v-4h-3v-4h-3V10h3z" fill="#542134"/>' +
        '    <path d="M22 10h7v2h6v-2h7v10h-3v4h-3v4h-3v3h-2v-3h-3v-4h-3v-4h-3z" fill="#F69BB4"/>' +
        '    <rect x="24" y="12" width="5" height="3" fill="#FFF3F5"/>' +
        '  </svg>' +
        '</div>';
    } else {
      overlay.innerHTML =
        '<div class="smt-n-veil"></div>' +
        '<div class="smt-n-ring"><div class="smt-n-inner">' +
        '  <svg viewBox="0 0 32 32" width="42" height="42" fill="none">' +
        '    <path d="M12 22V9l9-2v12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '    <circle cx="9.5" cy="22" r="2.8" fill="currentColor"/><circle cx="18.5" cy="19.2" r="2.6" fill="currentColor"/>' +
        '  </svg>' +
        '</div></div>';
    }

    overlay.classList.add("smt-tr-active");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        overlay.classList.add("smt-tr-in");
      });
    });

    window.setTimeout(function () {
      commitTheme();
    }, 280);

    window.setTimeout(function () {
      overlay.classList.remove("smt-tr-in");
      overlay.classList.add("smt-tr-out");
    }, 360);

    window.setTimeout(function () {
      overlay.className = "";
      overlay.innerHTML = "";
      runtime.switching = false;
    }, 740);
  }

  function cycleTheme() {
    var idx = READY_THEMES.indexOf(runtime.currentTheme);
    var next = READY_THEMES[(idx + 1) % READY_THEMES.length];
    switchThemeLive(next, true);
  }

  /* ---------- Ust Bar Tek Ikonlu Tema Degistirici (Yazi Kalabaligi Yok) ---------- */
  function updateTriggerUI() {
    var qBtn = document.getElementById("smt-quick-toggle");
    var loc = DICT[getLocale()];
    var tip = loc.quickSwitchTip + " (Alt+T) • Sağ tık: " + loc.switcherTitle;
    if (qBtn) {
      qBtn.title = tip;
      qBtn.setAttribute("aria-label", tip);
    }
  }

  function closeModal() {
    var existing = document.getElementById("smt-switcher-modal");
    if (existing) existing.remove();
  }

  function openModal() {
    closeModal();
    var locale = getLocale();
    var loc = DICT[locale];

    var cardsHtml = "";
    for (var i = 0; i < loc.themes.length; i++) {
      var item = loc.themes[i];
      var isSelected = item.id === runtime.currentTheme;
      var isPlanned = item.status === "planned";
      var badgeText = isSelected ? loc.activeBadge : (isPlanned ? loc.plannedBadge : loc.switchBtn + " →");
      cardsHtml +=
        '<button type="button" class="smt-theme-option' +
        (isSelected ? " smt-is-selected" : "") +
        (isPlanned ? " smt-is-disabled" : "") +
        '" data-theme-id="' + item.id + '"' + (isPlanned ? " disabled" : "") + '>' +
        '<div><div style="font-weight:700;font-size:14px;">' + item.name + '</div>' +
        '<div style="font-size:12px;opacity:0.8;">' + item.desc + '</div></div>' +
        '<span class="smt-badge' + (isSelected ? " smt-badge-crimson" : "") + '">' + badgeText + '</span>' +
        '</button>';
    }

    var modal = document.createElement("div");
    modal.id = "smt-switcher-modal";
    modal.className = "smt-modal-backdrop";
    modal.innerHTML =
      '<div class="smt-modal-panel" role="dialog" aria-modal="true" aria-label="' + loc.switcherTitle + '">' +
      '<div class="smt-modal-head">' +
      '<div><div style="font-size:15px;font-weight:800;">' + loc.switcherTitle + '</div>' +
      '<div style="font-size:11.5px;opacity:0.8;">' + loc.activeThemeLabel + ': ' + runtime.currentTheme.toUpperCase() + '</div></div>' +
      '<button type="button" id="smt-modal-close" style="background:transparent;border:1px solid currentColor;color:inherit;border-radius:6px;padding:4px 10px;cursor:pointer;">✕ ' + loc.close + '</button>' +
      '</div>' +
      '<div class="smt-modal-body">' +
      cardsHtml +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:6px;">' +
      '<strong style="font-size:12.5px;">' + loc.languageLabel + '</strong>' +
      '<div style="display:flex;gap:8px;">' +
      '<button type="button" data-locale="tr-TR" style="padding:6px 12px;border-radius:6px;cursor:pointer;border:1px solid currentColor;background:transparent;color:inherit;' + (locale === "tr-TR" ? "font-weight:800;" : "opacity:0.7;") + '">Türkçe</button>' +
      '<button type="button" data-locale="en-US" style="padding:6px 12px;border-radius:6px;cursor:pointer;border:1px solid currentColor;background:transparent;color:inherit;' + (locale === "en-US" ? "font-weight:800;" : "opacity:0.7;") + '">English</button>' +
      '</div></div>' +
      '<div style="font-size:11px;opacity:0.78;">' + loc.restoreHint + '</div>' +
      '<div class="smt-cmd-box">.\\desktop\\scripts\\restore-original.ps1</div>' +
      '</div></div>';

    document.body.appendChild(modal);

    modal.addEventListener("click", function (ev) { if (ev.target === modal) closeModal(); });
    document.getElementById("smt-modal-close").addEventListener("click", closeModal);

    var themeBtns = modal.querySelectorAll("[data-theme-id]");
    for (var j = 0; j < themeBtns.length; j++) {
      themeBtns[j].addEventListener("click", function () {
        var id = this.getAttribute("data-theme-id");
        if (!id || this.disabled) return;
        if (id === runtime.currentTheme) {
          closeModal();
          return;
        }
        switchThemeLive(id, true);
      });
    }

    var locBtns = modal.querySelectorAll("[data-locale]");
    for (var k = 0; k < locBtns.length; k++) {
      locBtns[k].addEventListener("click", function () {
        setLocale(this.getAttribute("data-locale"));
        openModal();
      });
    }
  }

  function injectTopControls() {
    var topRight =
      document.querySelector(".main-globalNav-contentRight") ||
      document.querySelector(".main-topBar-topbarContentRight") ||
      document.querySelector(".Root__globalNav");
    if (!topRight || document.getElementById("smt-top-controls")) return;

    var wrap = document.createElement("div");
    wrap.id = "smt-top-controls";
    wrap.className = "smt-top-controls";

    var quickBtn = document.createElement("button");
    quickBtn.id = "smt-quick-toggle";
    quickBtn.type = "button";
    quickBtn.className = "smt-quick-toggle";
    quickBtn.textContent = "⇄";
    quickBtn.addEventListener("click", function (ev) {
      if (ev.shiftKey) openModal();
      else cycleTheme();
    });
    quickBtn.addEventListener("contextmenu", function (ev) {
      ev.preventDefault();
      openModal();
    });

    wrap.appendChild(quickBtn);
    topRight.insertBefore(wrap, topRight.firstChild);
    updateTriggerUI();
  }

  /* ---------- Klavye Kisayolu (Alt+T: Sonraki Tema, Shift+Alt+T: Secici Modal) ---------- */
  var shortcutBound = false;
  function bindKeyboardShortcut() {
    if (shortcutBound) return;
    shortcutBound = true;
    document.addEventListener("keydown", function (ev) {
      if (!ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var k = (ev.key || "").toLowerCase();
      if (k !== "t") return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || (ev.target && ev.target.isContentEditable)) return;
      ev.preventDefault();
      if (ev.shiftKey) openModal();
      else cycleTheme();
    });
  }

  /* ---------- Cupid Arka Plan Fare Piksel Yildiz & Kalp Izi ---------- */
  var cupidTrailBound = false;
  var cupidSparkCount = 0;
  var cupidLastTs = 0;
  var cupidLastX = -999;
  var cupidLastY = -999;
  var cupidSpriteIdx = 0;

  var CUPID_PIXEL_SPRITES = [
    /* Altin 8-bit piksel yildiz */
    '<svg viewBox="0 0 11 11" width="13" height="13" shape-rendering="crispEdges">' +
      '<rect x="5" y="0" width="1" height="11" fill="#542134"/>' +
      '<rect x="0" y="5" width="11" height="1" fill="#542134"/>' +
      '<rect x="5" y="1" width="1" height="9" fill="#F6DC78"/>' +
      '<rect x="1" y="5" width="9" height="1" fill="#F6DC78"/>' +
      '<rect x="4" y="4" width="3" height="3" fill="#FFF6C4"/>' +
    '</svg>',
    /* Pembe 8-bit piksel kalp */
    '<svg viewBox="0 0 11 10" width="13" height="12" shape-rendering="crispEdges">' +
      '<path d="M2 0h3v1h1V0h3v1h2v4H9v2H7v2H5v1H4V9H2V7H0V1h2z" fill="#542134"/>' +
      '<path d="M2 1h3v1h1V1h3v4H7v2H5v1H4V7H2V5H1V1z" fill="#F6A2BA"/>' +
      '<rect x="2" y="2" width="2" height="1" fill="#FFF2F5"/>' +
    '</svg>',
    /* Kucuk krem 4-piksel parilti */
    '<svg viewBox="0 0 9 9" width="10" height="10" shape-rendering="crispEdges">' +
      '<rect x="4" y="1" width="1" height="7" fill="#FCEBEC"/>' +
      '<rect x="1" y="4" width="7" height="1" fill="#FCEBEC"/>' +
      '<rect x="4" y="4" width="1" height="1" fill="#F6DC78"/>' +
    '</svg>'
  ];

  function bindCupidCursorTrail() {
    if (cupidTrailBound) return;
    cupidTrailBound = true;
    document.addEventListener("mousemove", function (ev) {
      if (runtime.currentTheme !== "cupid") return;
      if (cupidSparkCount >= 16) return;
      var target = ev.target;
      if (!target || typeof target.closest !== "function") return;
      // Yalnizca Cupid arka plan zemininde (.cp-canvas bosluklarinda) ciksin, buton/yazi kirletmesin
      if (!target.closest(".cp-canvas") || target.closest(".cp-window")) return;

      var now = Date.now();
      if (now - cupidLastTs < 48) return;
      var dx = ev.clientX - cupidLastX;
      var dy = ev.clientY - cupidLastY;
      if (dx * dx + dy * dy < 576) return;

      cupidLastTs = now;
      cupidLastX = ev.clientX;
      cupidLastY = ev.clientY;
      cupidSparkCount++;

      var spark = document.createElement("span");
      spark.className = "cp-cursor-spark";
      spark.style.left = (ev.clientX - 6) + "px";
      spark.style.top = (ev.clientY - 6) + "px";
      spark.style.opacity = "0.96";
      spark.style.transform = "translate(0, 0) scale(0.9)";
      spark.innerHTML = CUPID_PIXEL_SPRITES[cupidSpriteIdx % CUPID_PIXEL_SPRITES.length];
      cupidSpriteIdx++;
      document.body.appendChild(spark);

      var driftX = ((cupidSpriteIdx % 3) - 1) * 9;
      window.requestAnimationFrame(function () {
        spark.style.transform = "translate(" + driftX + "px, -18px) scale(1.12)";
        spark.style.opacity = "0";
      });

      window.setTimeout(function () {
        spark.remove();
        cupidSparkCount = Math.max(0, cupidSparkCount - 1);
      }, 680);
    }, { passive: true });
  }

  function syncThemeFromRoute() {
    if (runtime.switching) return;
    try {
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      var p = (hist && hist.location && hist.location.pathname) || "";
      if (p === "/cupid-player" && runtime.currentTheme !== "cupid") {
        switchThemeLive("cupid", true);
      } else if (p === "/vinyl-home" && runtime.currentTheme !== "vinyl") {
        switchThemeLive("vinyl", true);
      } else if (p === "/neumorphic-player" && runtime.currentTheme !== "neumorphic") {
        switchThemeLive("neumorphic", true);
      }
    } catch (_err) {}
  }

  function routeOnInitialBoot() {
    try {
      if (window.sessionStorage.getItem(SESSION_BOOT_ROUTED) === "1") return;
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      var bundle = window.__SMT_THEMES && window.__SMT_THEMES[runtime.currentTheme];
      if (!hist || !hist.location || !bundle || !bundle.route) return;
      if (hist.location.pathname === "/") {
        window.sessionStorage.setItem(SESSION_BOOT_ROUTED, "1");
        hist.push(bundle.route);
      }
    } catch (_err) {}
  }

  function bootstrap(attempt) {
    ensureEngineBaseCss();
    if (attempt === 0) {
      runtime.currentTheme = getSavedTheme();
      applyThemeStylesheet(runtime.currentTheme);
    }

    injectTopControls();
    bindKeyboardShortcut();
    bindCupidCursorTrail();
    mountBottomWidgetsForTheme(runtime.currentTheme);
    routeOnInitialBoot();

    var ready =
      document.getElementById("smt-top-controls") &&
      document.querySelector(".main-nowPlayingBar-center .player-controls") &&
      window.Spicetify && Spicetify.Player && Spicetify.Platform && Spicetify.Platform.History;

    if (!ready && attempt < 50) {
      window.setTimeout(function () { bootstrap(attempt + 1); }, 250);
      return;
    }

    if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.addEventListener === "function") {
      Spicetify.Player.addEventListener("onprogress", updateBottomProgress);
      Spicetify.Player.addEventListener("songchange", updateBottomProgress);
      Spicetify.Player.addEventListener("onplaypause", updateBottomProgress);
    }
    if (window.Spicetify && Spicetify.Menu && Spicetify.Menu.Item) {
      try {
        new Spicetify.Menu.Item(DICT[getLocale()].switcherTitle, false, openModal).register();
      } catch (_err) {}
    }

    if (window.Spicetify && Spicetify.Platform && Spicetify.Platform.History && typeof Spicetify.Platform.History.listen === "function") {
      Spicetify.Platform.History.listen(syncThemeFromRoute);
    }

    window.setInterval(function () {
      injectTopControls();
      syncThemeFromRoute();
      mountBottomWidgetsForTheme(runtime.currentTheme);
      updateBottomProgress();
    }, 600);

    window.__smtOpenSwitcher = openModal;
    window.__smtSwitchTheme = switchThemeLive;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { bootstrap(0); });
  } else {
    bootstrap(0);
  }
})();
