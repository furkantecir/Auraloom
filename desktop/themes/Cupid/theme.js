/* AURALOOM — THEME 02: Cupid (Spicetify theme.js)
 *  - Acilista bir kez /cupid-player (Retro Piksel Cupid Oynatici) ekranina gecer
 *  - Alt oynatici barina pembe piksel kalp karesi ve yildiz imlecli gercek
 *    ilerleme cubugu (Spicetify.Player.seek) ekler
 */
(function initCupidShell() {
  "use strict";
  if (window.__SMT_ENGINE_ACTIVE || document.querySelector('script[src*="smt-theme-switcher"]')) return;

  var SESSION_AUTO_KEY = "smt:cupidAutoOpened";
  var PIXEL_STAR_SVG =
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges">' +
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

  function fmt(ms) {
    if (window.Spicetify && Spicetify.Player && typeof Spicetify.Player.formatTime === "function") {
      return Spicetify.Player.formatTime(ms || 0);
    }
    var s = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function openCupidOnStartup() {
    try {
      if (window.sessionStorage.getItem(SESSION_AUTO_KEY) === "1") return;
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (!hist || !hist.location || typeof hist.push !== "function") return;
      if (hist.location.pathname === "/") {
        window.sessionStorage.setItem(SESSION_AUTO_KEY, "1");
        hist.push("/cupid-player");
      }
    } catch (_err) {}
  }

  function ensureHeartSquare() {
    var bar = document.querySelector(".main-nowPlayingBar-nowPlayingBar");
    if (!bar || bar.querySelector(".cp-player-heart-square")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cp-player-heart-square";
    btn.title = "Cupid Oynatıcı";
    btn.setAttribute("aria-label", "Cupid Oynatıcı");
    btn.textContent = "♥";
    btn.addEventListener("click", function () {
      var hist = window.Spicetify && Spicetify.Platform && Spicetify.Platform.History;
      if (hist && typeof hist.push === "function") {
        if (hist.location && hist.location.pathname === "/cupid-player") {
          hist.goBack();
        } else {
          hist.push("/cupid-player");
        }
      }
    });
    bar.insertBefore(btn, bar.firstChild);
  }

  function updateStarBar() {
    var host = document.getElementById("cp-live-star-host");
    if (!host || !window.Spicetify || !Spicetify.Player) return;

    var pct = 0;
    var elapsed = 0;
    var duration = 0;
    try {
      pct = Math.max(0, Math.min(1, Number(Spicetify.Player.getProgressPercent()) || 0));
      elapsed = Number(Spicetify.Player.getProgress()) || 0;
      duration = Number(Spicetify.Player.getDuration()) || 0;
    } catch (_err) {}

    var startEl = host.querySelector(".cp-live-star-start");
    var endEl = host.querySelector(".cp-live-star-end");
    var fillEl = host.querySelector(".cp-live-star-fill");
    var thumbEl = host.querySelector(".cp-live-star-thumb");

    if (startEl) startEl.textContent = fmt(elapsed);
    if (endEl) endEl.textContent = fmt(duration);
    if (fillEl) fillEl.style.width = (pct * 100).toFixed(2) + "%";
    if (thumbEl) thumbEl.style.left = (pct * 100).toFixed(2) + "%";
  }

  function ensureStarProgressBar() {
    var center = document.querySelector(".main-nowPlayingBar-center .player-controls");
    if (!center) return;
    if (document.getElementById("cp-live-star-host")) {
      updateStarBar();
      return;
    }

    var host = document.createElement("div");
    host.id = "cp-live-star-host";
    host.className = "cp-live-star-host";
    host.innerHTML =
      '<span class="cp-live-star-time cp-live-star-start">0:00</span>' +
      '<div class="cp-live-star-track" title="İlerletmek için tıklayın">' +
      '  <div class="cp-live-star-fill"></div>' +
      '  <span class="cp-live-star-thumb">' + PIXEL_STAR_SVG + '</span>' +
      '</div>' +
      '<span class="cp-live-star-time cp-live-star-end" style="text-align:right;">0:00</span>';

    var track = host.querySelector(".cp-live-star-track");
    track.addEventListener("click", function (ev) {
      if (!window.Spicetify || !Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
      var rect = track.getBoundingClientRect();
      if (!rect.width) return;
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      Spicetify.Player.seek(ratio);
      updateStarBar();
    });

    center.appendChild(host);
    document.body.classList.add("cp-has-star-bar");
    updateStarBar();
  }

  function mountAll() {
    ensureHeartSquare();
    ensureStarProgressBar();
    openCupidOnStartup();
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
        Spicetify.Player.addEventListener("onprogress", updateStarBar);
        Spicetify.Player.addEventListener("songchange", updateStarBar);
        Spicetify.Player.addEventListener("onplaypause", updateStarBar);
      }
      window.setInterval(function () {
        mountAll();
        updateStarBar();
      }, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { bootstrap(0); });
  } else {
    bootstrap(0);
  }
})();
