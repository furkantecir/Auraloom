/* AURALOOM — THEME 03: Neumorphic (Spicetify theme.js)
 *  - Yalnizca smt-theme-switcher.js yuklu degilse tek basina calisir
 *  - Acilista bir kez /neumorphic-player gorunumune gecer ve alt bar cubugunu baglar
 */
(function initNeumorphicShell() {
  "use strict";
  if (window.__SMT_ENGINE_ACTIVE || document.querySelector('script[src*="smt-theme-switcher"]')) return;

  var SESSION_AUTO_KEY = "smt:neumorphicAutoOpened";

  function fmt(ms) {
    if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.formatTime === "function") {
      return Spicetify.Player.formatTime(ms || 0);
    }
    var s = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function openOnStartup() {
    try {
      if (window.sessionStorage.getItem(SESSION_AUTO_KEY) === "1") return;
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (!hist || !hist.location || typeof hist.push !== "function") return;
      if (hist.location.pathname === "/") {
        window.sessionStorage.setItem(SESSION_AUTO_KEY, "1");
        hist.push("/neumorphic-player");
      }
    } catch (_err) {}
  }

  function ensureNoteSquare() {
    var bar = document.querySelector(".main-nowPlayingBar-nowPlayingBar");
    if (!bar || bar.querySelector(".nm-player-note-square")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nm-player-note-square";
    btn.title = "Neumorphic Oynatıcı";
    btn.setAttribute("aria-label", "Neumorphic Oynatıcı");
    btn.textContent = "♪";
    btn.addEventListener("click", function () {
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (!hist || typeof hist.push !== "function") return;
      if (hist.location && hist.location.pathname === "/neumorphic-player") hist.goBack();
      else hist.push("/neumorphic-player");
    });
    bar.insertBefore(btn, bar.firstChild);
  }

  function updateBar() {
    var host = document.getElementById("nm-live-bar-host");
    if (!host || !window.Spicetify || !Spicetify.Player) return;

    var pct = 0;
    var elapsed = 0;
    var duration = 0;
    try {
      pct = Math.max(0, Math.min(1, Number(Spicetify.Player.getProgressPercent()) || 0));
      elapsed = Number(Spicetify.Player.getProgress()) || 0;
      duration = Number(Spicetify.Player.getDuration()) || 0;
    } catch (_err) {}

    var startEl = host.querySelector(".nm-live-start");
    var endEl = host.querySelector(".nm-live-end");
    var fillEl = host.querySelector(".nm-live-fill");
    if (startEl) startEl.textContent = fmt(elapsed);
    if (endEl) endEl.textContent = fmt(duration);
    if (fillEl) fillEl.style.width = (pct * 100).toFixed(2) + "%";
  }

  function ensureProgressBar() {
    var center = document.querySelector(".main-nowPlayingBar-center .player-controls");
    if (!center) return;
    if (document.getElementById("nm-live-bar-host")) {
      updateBar();
      return;
    }

    var host = document.createElement("div");
    host.id = "nm-live-bar-host";
    host.className = "nm-live-bar-host";
    host.innerHTML =
      '<span class="nm-live-time nm-live-start">0:00</span>' +
      '<div class="nm-live-track" title="İlerletmek için tıklayın"><div class="nm-live-fill"></div></div>' +
      '<span class="nm-live-time nm-live-end" style="text-align:right;">0:00</span>';

    var track = host.querySelector(".nm-live-track");
    track.addEventListener("click", function (ev) {
      if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
      var rect = track.getBoundingClientRect();
      if (!rect.width) return;
      Spicetify.Player.seek(Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)));
      updateBar();
    });

    center.appendChild(host);
    document.body.classList.add("nm-has-live-bar");
    updateBar();
  }

  function mountAll() {
    ensureNoteSquare();
    ensureProgressBar();
    openOnStartup();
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
        Spicetify.Player.addEventListener("onprogress", updateBar);
        Spicetify.Player.addEventListener("songchange", updateBar);
        Spicetify.Player.addEventListener("onplaypause", updateBar);
      }
      window.setInterval(function () {
        mountAll();
        updateBar();
      }, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { bootstrap(0); });
  } else {
    bootstrap(0);
  }
})();
