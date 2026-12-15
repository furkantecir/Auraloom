/* AURALOOM — THEME 01: Vinyl (Revision 01.5 — Live Reactive Audio Wave + Vinyl Controls)
 *  - Acilista bir kez /vinyl-home (Tam Ekran VinylList Custom App) gorunumune gecer
 *  - Alt oynatici barina sol beyaz kare, tiklanabilir & canli ses animasyonlu kirmizi
 *    dalga ilerleme cubugu (calarken ritmik canli hareket, duraklatinca sakin durus)
 *    ve sag dairesel Vinyl kontrol kadranini ekler
 */
(function initVinylShell() {
  "use strict";
  if (window.__SMT_ENGINE_ACTIVE || document.querySelector('script[src*="smt-theme-switcher"]')) return;

  var SESSION_AUTO_KEY = "smt:vinylAutoOpened";
  var WAVE_PROFILE = [
    26, 40, 30, 56, 78, 48, 92, 62, 36, 54, 86, 58, 42, 30, 68, 94,
    50, 34, 62, 46, 28, 40, 74, 88, 54, 34, 48, 70, 96, 58, 42, 26,
    50, 64, 38, 26, 46, 62, 36, 26, 40, 30
  ];

  var waveState = {
    litCount: 0,
    audioEnergy: 1.0,
    phase: 0,
    lastFrameTs: 0,
    rafId: 0,
    lastTrackUri: ""
  };

  function fmt(ms) {
    if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.formatTime === "function") {
      return Spicetify.Player.formatTime(ms || 0);
    }
    var s = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function isPlayerPlaying() {
    try {
      if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.isPlaying === "function") {
        return !!Spicetify.Player.isPlaying();
      }
    } catch (_err) {}
    return false;
  }

  function openVinylHomeOnStartup() {
    try {
      if (window.sessionStorage.getItem(SESSION_AUTO_KEY) === "1") return;
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (!hist || !hist.location || typeof hist.push !== "function") return;
      if (hist.location.pathname === "/") {
        window.sessionStorage.setItem(SESSION_AUTO_KEY, "1");
        hist.push("/vinyl-home");
      }
    } catch (_err) {}
  }

  function ensureBackSquareInLivePlayer() {
    var bar = document.querySelector(".main-nowPlayingBar-nowPlayingBar");
    if (!bar || bar.querySelector(".v-player-back-square")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v-player-back-square";
    btn.setAttribute("aria-label", "Plak Ana Sayfası / Geri");
    btn.title = "Plak Ana Sayfası / Geri";
    btn.textContent = "←";
    btn.addEventListener("click", function () {
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (hist && typeof hist.push === "function") {
        if (hist.location && hist.location.pathname === "/vinyl-home") {
          hist.goBack();
        } else {
          hist.push("/vinyl-home");
        }
      }
    });
    bar.insertBefore(btn, bar.firstChild);
  }

  function ensureRightDialButton() {
    var right = document.querySelector(".main-nowPlayingBar-right");
    if (!right || right.querySelector(".v-live-dial-btn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v-live-dial-btn";
    btn.title = "Plak Görünümü";
    btn.setAttribute("aria-label", "Plak Görünümü");
    btn.innerHTML = '<span class="v-live-dial-dot"></span>';
    btn.addEventListener("click", function () {
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (hist && typeof hist.push === "function") {
        hist.push("/vinyl-home");
      }
    });
    right.appendChild(btn);
  }

  function refreshTrackAudioTempo() {
    try {
      var uri = window.Spicetify && Spicetify.Player && Spicetify.Player.data && Spicetify.Player.data.item && Spicetify.Player.data.item.uri;
      if (!uri || uri === waveState.lastTrackUri) return;
      waveState.lastTrackUri = uri;
      waveState.audioEnergy = 1.0;
      if (typeof Spicetify.getAudioData === "function") {
        Spicetify.getAudioData(uri).then(function (audio) {
          if (audio && audio.track && audio.track.tempo) {
            waveState.audioEnergy = Math.max(0.75, Math.min(1.45, Number(audio.track.tempo) / 115));
          }
        }).catch(function () {});
      }
    } catch (_err) {}
  }

  function updateWaveformProgress() {
    var host = document.getElementById("v-live-wave-host");
    if (!host || !window.Spicetify || !Spicetify.Player) return;

    var pct = 0;
    var elapsed = 0;
    var duration = 0;
    try {
      pct = Number(Spicetify.Player.getProgressPercent()) || 0;
      elapsed = Number(Spicetify.Player.getProgress()) || 0;
      duration = Number(Spicetify.Player.getDuration()) || 0;
    } catch (_err) {}

    var playing = isPlayerPlaying();
    document.body.classList.toggle("v-is-playing", playing);

    var tStart = host.querySelector(".v-live-time-start");
    var tEnd = host.querySelector(".v-live-time-end");
    if (tStart) tStart.textContent = fmt(elapsed);
    if (tEnd) tEnd.textContent = fmt(duration);

    var bars = host.querySelectorAll(".v-live-wave-bar");
    var litCount = Math.round(pct * bars.length);
    waveState.litCount = litCount;

    for (var i = 0; i < bars.length; i++) {
      bars[i].classList.toggle("v-is-played", i < litCount);
      bars[i].classList.toggle("v-is-head", playing && i === Math.max(0, litCount - 1));
      if (!playing) {
        bars[i].style.transform = "scaleY(0.55)";
      }
    }
    refreshTrackAudioTempo();
  }

  function animateWaveFrame(ts) {
    waveState.rafId = window.requestAnimationFrame(animateWaveFrame);
    if (ts - waveState.lastFrameTs < 75) return;
    waveState.lastFrameTs = ts;

    var host = document.getElementById("v-live-wave-host");
    if (!host) return;
    var playing = isPlayerPlaying();
    document.body.classList.toggle("v-is-playing", playing);
    if (!playing) return;

    var bars = host.querySelectorAll(".v-live-wave-bar");
    if (!bars.length) return;

    waveState.phase += 0.38 * waveState.audioEnergy;
    var head = Math.max(0, waveState.litCount - 1);

    for (var i = 0; i < bars.length; i++) {
      var distFromHead = Math.abs(i - head);
      var focusBoost = distFromHead <= 4 ? (1.35 - distFromHead * 0.1) : (i < waveState.litCount ? 1.05 : 0.72);
      var w1 = Math.sin(waveState.phase + i * 0.62);
      var w2 = Math.cos(waveState.phase * 1.45 - i * 0.37);
      var w3 = Math.sin(waveState.phase * 0.75 + i * 1.15);
      var wave = 0.76 + (w1 * 0.24 + w2 * 0.18 + w3 * 0.12) * focusBoost;
      var clamped = Math.max(0.28, Math.min(1.48, wave));
      bars[i].style.transform = "scaleY(" + clamped.toFixed(3) + ")";
    }
  }

  function ensureLiveWaveformBar() {
    var center = document.querySelector(".main-nowPlayingBar-center .player-controls");
    if (!center) return;
    if (document.getElementById("v-live-wave-host")) {
      updateWaveformProgress();
      return;
    }

    var host = document.createElement("div");
    host.id = "v-live-wave-host";
    host.className = "v-live-wave-host";

    var startSpan = document.createElement("span");
    startSpan.className = "v-live-time v-live-time-start";
    startSpan.textContent = "0:00";

    var barsWrap = document.createElement("div");
    barsWrap.className = "v-live-wave-bars";
    barsWrap.title = "İlerletmek için tıklayın";

    for (var i = 0; i < WAVE_PROFILE.length; i++) {
      var barEl = document.createElement("span");
      barEl.className = "v-live-wave-bar";
      barEl.style.height = WAVE_PROFILE[i] + "%";
      barsWrap.appendChild(barEl);
    }

    barsWrap.addEventListener("click", function (ev) {
      if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
      var rect = barsWrap.getBoundingClientRect();
      if (!rect.width) return;
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      Spicetify.Player.seek(ratio);
      updateWaveformProgress();
    });

    var endSpan = document.createElement("span");
    endSpan.className = "v-live-time v-live-time-end";
    endSpan.textContent = "0:00";
    endSpan.style.textAlign = "right";

    host.appendChild(startSpan);
    host.appendChild(barsWrap);
    host.appendChild(endSpan);
    center.appendChild(host);
    document.body.classList.add("v-has-live-wave");
    updateWaveformProgress();

    if (!waveState.rafId) {
      waveState.rafId = window.requestAnimationFrame(animateWaveFrame);
    }
  }

  function mountAll() {
    ensureBackSquareInLivePlayer();
    ensureRightDialButton();
    ensureLiveWaveformBar();
    openVinylHomeOnStartup();
  }

  function bootstrap(attempt) {
    var hasSpicetify = !!(window.Spicetify && Spicetify.Player && Spicetify.Platform && Spicetify.Platform.History);
    var hasBar = !!document.querySelector(".main-nowPlayingBar-center .player-controls");

    if (hasBar) mountAll();

    if ((!hasSpicetify || !hasBar) && attempt < 50) {
      window.setTimeout(function () { bootstrap(attempt + 1); }, 250);
      return;
    }

    if (hasSpicetify) {
      if (typeof Spicetify.Player.addEventListener === "function") {
        Spicetify.Player.addEventListener("onprogress", updateWaveformProgress);
        Spicetify.Player.addEventListener("songchange", updateWaveformProgress);
        Spicetify.Player.addEventListener("onplaypause", updateWaveformProgress);
      }
      window.setInterval(function () {
        mountAll();
        updateWaveformProgress();
      }, 600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { bootstrap(0); });
  } else {
    bootstrap(0);
  }
})();
