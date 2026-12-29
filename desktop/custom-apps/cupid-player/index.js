/* AURALOOM — Spicetify Custom App: cupid-player (THEME 02: Cupid Rev 2)
 *  - Gercek 16-bit piksel sanat pikap odasi (window.__SMT_CUPID_ROOM_URL) + canli nota/yildiz pariltisi
 *  - Detayli piksel pembe fiyonk, kalp suslemeleri ve buyuk dokunsal piksel kontrol ikonlari
 *  - Gercek Spotify Player, Queue (uid+uri), RootlistAPI ve UserAPI entegrasyonu
 */
// eslint-disable-next-line no-unused-vars
function render() {
  var React = Spicetify.React;
  return React.createElement(CupidPlayerApp);
}

function CupidPlayerApp() {
  var React = Spicetify.React;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var LOCALES = {
    "tr-TR": {
      windowTitle: "cupid oynatıcı",
      queueWindowTitle: "sıradaki parçalar",
      nowPlaying: "şu an çalıyor..",
      byPrefix: "sanatçı:",
      tabQueue: "Sıra",
      tabPlaylists: "Listelerim",
      openAlbum: "Albüme Git",
      seeArtwork: "Kapağı Gör",
      play: "Çal",
      pause: "Duraklat",
      prev: "Önceki",
      next: "Sonraki",
      statusPlaying: "çalıyor",
      statusPaused: "duraklatıldı",
      userDeckSuffix: "pikap listesi",
      noTrack: "Parça Seçilmedi",
      noArtist: "Dinlemek için bir parça seç",
      artworkModal: "Albüm Kapağı",
      playlistSub: "Çalma Listesi"
    },
    "en-US": {
      windowTitle: "cupid player",
      queueWindowTitle: "up next queue",
      nowPlaying: "now playing..",
      byPrefix: "by",
      tabQueue: "Queue",
      tabPlaylists: "Playlists",
      openAlbum: "Open Album",
      seeArtwork: "See Artwork",
      play: "Play",
      pause: "Pause",
      prev: "Previous",
      next: "Next",
      statusPlaying: "playing",
      statusPaused: "paused",
      userDeckSuffix: "turntable deck",
      noTrack: "No Track Selected",
      noArtist: "Pick a track to start playing",
      artworkModal: "Album Artwork",
      playlistSub: "Playlist"
    }
  };

  function getLoc() {
    var key = "en-US";
    try {
      var saved = window.localStorage.getItem("smt:locale");
      if (saved && LOCALES[saved]) return LOCALES[saved];
      var spLoc = (window.Spicetify && Spicetify.Locale && typeof Spicetify.Locale.getLocale === "function" && Spicetify.Locale.getLocale()) || document.documentElement.lang || navigator.language || "";
      if (String(spLoc).toLowerCase().indexOf("tr") === 0) key = "tr-TR";
    } catch (_err) {}
    return LOCALES[key];
  }

  function resolveImg(raw) {
    if (!raw) return "";
    if (raw.indexOf("spotify:image:") === 0) {
      return "https://i.scdn.co/image/" + raw.replace("spotify:image:", "");
    }
    return raw;
  }

  function getItemArt(item) {
    if (!item) return "";
    if (item.images && item.images[0] && item.images[0].url) return resolveImg(item.images[0].url);
    var m = item.metadata || {};
    return resolveImg(m.image_xlarge_url || m.image_large_url || m.image_url || "");
  }

  function getItemDurationMs(item) {
    if (!item) return 0;
    if (item.duration && item.duration.milliseconds) return Number(item.duration.milliseconds) || 0;
    var m = item.metadata || {};
    var v = Number(m.duration || m.duration_ms || 0);
    return isNaN(v) ? 0 : v;
  }

  function fmt(ms) {
    if (!ms || ms <= 0) return "";
    if (Spicetify.Player && typeof Spicetify.Player.formatTime === "function") {
      return Spicetify.Player.formatTime(ms);
    }
    var s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function navigateToUri(uri) {
    if (!uri || !Spicetify.Platform || !Spicetify.Platform.History) return;
    try {
      if (Spicetify.URI && typeof Spicetify.URI.fromString === "function") {
        var parsed = Spicetify.URI.fromString(uri);
        if (parsed && typeof parsed.toURLPath === "function") {
          Spicetify.Platform.History.push(parsed.toURLPath(true));
          return;
        }
      }
      var parts = uri.split(":");
      if (parts.length >= 3) Spicetify.Platform.History.push("/" + parts[1] + "/" + parts[2]);
    } catch (_err) {}
  }

  function readState() {
    var p = Spicetify.Player || {};
    var data = p.data || {};
    var current = data.item || null;
    var nextRaw = (Spicetify.Queue && Array.isArray(Spicetify.Queue.nextTracks)) ? Spicetify.Queue.nextTracks : [];
    var tracks = [];
    if (current) tracks.push(current);
    for (var i = 0; i < nextRaw.length && tracks.length < 8; i++) {
      var raw = nextRaw[i];
      var ct = raw && raw.contextTrack ? raw.contextTrack : raw;
      if (ct && ct.uri) {
        tracks.push({
          uri: ct.uri,
          uid: ct.uid || (raw && raw.uid) || "",
          duration: ct.duration,
          metadata: ct.metadata || {}
        });
      }
    }
    var elapsed = 0;
    var duration = 0;
    var pct = 0;
    try {
      elapsed = Number(p.getProgress && p.getProgress()) || 0;
      duration = Number(p.getDuration && p.getDuration()) || getItemDurationMs(current);
      pct = Math.max(0, Math.min(1, Number(p.getProgressPercent && p.getProgressPercent()) || 0));
    } catch (_err) {}

    return {
      current: current,
      tracks: tracks,
      isPlaying: typeof p.isPlaying === "function" ? !!p.isPlaying() : !data.isPaused,
      isLiked: typeof p.getHeart === "function" ? !!p.getHeart() : false,
      elapsed: elapsed,
      duration: duration,
      pct: pct,
      contextUri: (data.context && data.context.uri) || ""
    };
  }

  var statePair = useState(readState);
  var state = statePair[0];
  var setState = statePair[1];

  var userPair = useState("Koleksiyon");
  var userName = userPair[0];
  var setUserName = userPair[1];

  var playlistsPair = useState([]);
  var playlists = playlistsPair[0];
  var setPlaylists = playlistsPair[1];

  var tabPair = useState(0);
  var activeTab = tabPair[0];
  var setActiveTab = tabPair[1];

  function playTrackItem(tr, isCurrent, contextUri) {
    if (!tr || !Spicetify.Player) return;
    if (isCurrent) {
      if (typeof Spicetify.Player.togglePlay === "function") Spicetify.Player.togglePlay();
      window.setTimeout(function () { setState(readState()); }, 160);
      return;
    }
    var origin = Spicetify.Player.origin || (Spicetify.Platform && Spicetify.Platform.PlayerAPI);
    var uri = tr.uri;
    var uid = tr.uid || (tr.metadata && tr.metadata.uid) || "";

    function tryDirect() {
      if (origin && typeof origin.play === "function") {
        if (contextUri) {
          return Promise.resolve(origin.play({ uri: contextUri }, {}, { skipTo: uid ? { uri: uri, uid: uid } : { uri: uri } }))
            .catch(function () { return origin.play({ uri: uri }, {}, {}); });
        }
        return Promise.resolve(origin.play({ uri: uri }, {}, {}));
      }
      if (typeof Spicetify.Player.playUri === "function") return Promise.resolve(Spicetify.Player.playUri(uri));
      return Promise.resolve();
    }

    var p = (origin && typeof origin.skipToNext === "function" && uri && uid)
      ? Promise.resolve(origin.skipToNext({ uri: uri, uid: uid })).catch(tryDirect)
      : tryDirect();

    p.finally(function () {
      window.setTimeout(function () { setState(readState()); }, 240);
    });
  }

  useEffect(function () {
    function sync() { setState(readState()); }
    var iv = window.setInterval(sync, 600);
    if (Spicetify.Player && typeof Spicetify.Player.addEventListener === "function") {
      Spicetify.Player.addEventListener("songchange", sync);
      Spicetify.Player.addEventListener("onplaypause", sync);
    }
    window.addEventListener("smt:locale-changed", sync);

    try {
      var uApi = Spicetify.Platform && Spicetify.Platform.UserAPI;
      if (uApi && typeof uApi.getUser === "function") {
        uApi.getUser().then(function (u) {
          if (u && (u.displayName || u.username)) setUserName(u.displayName || u.username);
        }).catch(function () {});
      }
    } catch (_e1) {}

    try {
      var rApi = Spicetify.Platform && Spicetify.Platform.RootlistAPI;
      if (rApi && typeof rApi.getContents === "function") {
        rApi.getContents().then(function (res) {
          var items = (res && res.items) ? res.items : [];
          setPlaylists(items.filter(function (x) { return x && x.type === "playlist"; }).slice(0, 8));
        }).catch(function () {});
      }
    } catch (_e2) {}

    return function () {
      window.clearInterval(iv);
      if (Spicetify.Player && typeof Spicetify.Player.removeEventListener === "function") {
        Spicetify.Player.removeEventListener("songchange", sync);
        Spicetify.Player.removeEventListener("onplaypause", sync);
      }
      window.removeEventListener("smt:locale-changed", sync);
    };
  }, []);

  var loc = getLoc();
  var meta = (state.current && state.current.metadata) || {};
  var art = getItemArt(state.current);
  var title = meta.title || loc.noTrack;
  var artist = meta.artist_name || loc.noArtist;
  var albumUri = meta.album_uri || "";
  var roomImgUrl = window.__SMT_CUPID_ROOM_URL || "";

  // Detayli cok-tonlu piksel pembe fiyonk (Cupid Player referansina sadik)
  var bowSvg = React.createElement(
    "svg",
    { className: "cp-bow-ornament", viewBox: "0 0 44 20", shapeRendering: "crispEdges" },
    // Dis bordo piksel kontur
    React.createElement("path", {
      d: "M7 2h6v1h3v2h3v1h6V5h3V3h3V2h6v2h2v7h-2v2h-5v-1h-3v2h2v4h-5v-3h-2v-3h-4v3h-2v3h-5v-4h2v-2h-3v1H7v-2H5V4h2z",
      fill: "#542134"
    }),
    // Sol ve sag pembe fiyonk halkalari
    React.createElement("path", { d: "M7 3h6v1h3v2h2v5h-2v1H7v-1H6V4h1z", fill: "#F6A8BE" }),
    React.createElement("path", { d: "M31 3h6v1h1v7h-1v1h-9v-1h-2V6h2V4h3z", fill: "#F6A8BE" }),
    // Krem parlama
    React.createElement("rect", { x: 8, y: 4, width: 5, height: 3, fill: "#FFF1F3" }),
    React.createElement("rect", { x: 31, y: 4, width: 5, height: 3, fill: "#FFF1F3" }),
    // Ic golge kivrimlari
    React.createElement("rect", { x: 11, y: 8, width: 5, height: 2, fill: "#D97592" }),
    React.createElement("rect", { x: 28, y: 8, width: 5, height: 2, fill: "#D97592" }),
    // Orta dugum
    React.createElement("rect", { x: 19, y: 6, width: 6, height: 6, fill: "#F9C6D4" }),
    React.createElement("rect", { x: 20, y: 7, width: 3, height: 2, fill: "#FFF1F3" }),
    // Sarkan kurdele uclari
    React.createElement("rect", { x: 14, y: 13, width: 4, height: 4, fill: "#EE93AD" }),
    React.createElement("rect", { x: 26, y: 13, width: 4, height: 4, fill: "#EE93AD" })
  );

  // Alt kenar detayli piksel kalp
  var bottomHeartSvg = React.createElement(
    "svg",
    { className: "cp-bottom-heart", viewBox: "0 0 19 16", shapeRendering: "crispEdges" },
    React.createElement("path", { d: "M3 1h5v1h3V1h5v1h2v6h-2v2h-2v2h-2v2h-2v1H9v-1H7v-2H5v-2H3V8H1V2h2z", fill: "#542134" }),
    React.createElement("path", { d: "M3 2h5v1h3V2h5v6h-2v2h-2v2h-2v2H9v-2H7v-2H5V8H3z", fill: "#F49CB5" }),
    React.createElement("rect", { x: 4, y: 3, width: 3, height: 2, fill: "#FFF2F4" }),
    React.createElement("rect", { x: 12, y: 8, width: 2, height: 2, fill: "#D9708E" })
  );

  // Detayli sari piksel yildiz imleci
  var starSvg = React.createElement(
    "svg",
    { viewBox: "0 0 16 16", width: 24, height: 24, shapeRendering: "crispEdges" },
    React.createElement("rect", { x: 7, y: 1, width: 2, height: 2, fill: "#542134" }),
    React.createElement("rect", { x: 6, y: 3, width: 4, height: 2, fill: "#542134" }),
    React.createElement("rect", { x: 1, y: 5, width: 14, height: 3, fill: "#542134" }),
    React.createElement("rect", { x: 3, y: 8, width: 10, height: 2, fill: "#542134" }),
    React.createElement("rect", { x: 2, y: 10, width: 5, height: 3, fill: "#542134" }),
    React.createElement("rect", { x: 9, y: 10, width: 5, height: 3, fill: "#542134" }),
    React.createElement("rect", { x: 7, y: 2, width: 2, height: 3, fill: "#F6DC78" }),
    React.createElement("rect", { x: 2, y: 6, width: 12, height: 2, fill: "#F6DC78" }),
    React.createElement("rect", { x: 4, y: 8, width: 8, height: 2, fill: "#F6DC78" }),
    React.createElement("rect", { x: 3, y: 10, width: 3, height: 2, fill: "#F6DC78" }),
    React.createElement("rect", { x: 10, y: 10, width: 3, height: 2, fill: "#F6DC78" }),
    React.createElement("rect", { x: 7, y: 5, width: 2, height: 2, fill: "#FFF7C2" })
  );

  // Buyuk, keskin piksel oynatma SVG ikonlari
  var iconPrev = React.createElement(
    "svg",
    { viewBox: "0 0 24 20", width: 24, height: 20, shapeRendering: "crispEdges" },
    React.createElement("path", { d: "M11 3v14L3 10l8-7zm10 0v14l-8-7 8-7z", fill: "#542134" })
  );
  var iconNext = React.createElement(
    "svg",
    { viewBox: "0 0 24 20", width: 24, height: 20, shapeRendering: "crispEdges" },
    React.createElement("path", { d: "M3 3v14l8-7-8-7zm10 0v14l8-7-8-7z", fill: "#542134" })
  );
  var iconPause = React.createElement(
    "svg",
    { viewBox: "0 0 20 20", width: 22, height: 22, shapeRendering: "crispEdges" },
    React.createElement("rect", { x: 4, y: 3, width: 4, height: 14, fill: "#542134" }),
    React.createElement("rect", { x: 12, y: 3, width: 4, height: 14, fill: "#542134" })
  );
  var iconPlay = React.createElement(
    "svg",
    { viewBox: "0 0 20 20", width: 22, height: 22, shapeRendering: "crispEdges" },
    React.createElement("path", { d: "M5 3v14l12-7L5 3z", fill: "#542134" })
  );

  var rows = activeTab === 1 && playlists.length > 0
    ? playlists.slice(0, 6).map(function (pl, i) {
      return {
        key: pl.uri || "pl-" + i,
        title: pl.name || loc.playlistSub,
        sub: (pl.owner && pl.owner.displayName) || loc.playlistSub,
        art: getItemArt(pl) || art,
        dur: "",
        active: state.contextUri === pl.uri,
        onClick: function () { navigateToUri(pl.uri); }
      };
    })
    : state.tracks.slice(0, 6).map(function (tr, i) {
      var tm = tr.metadata || {};
      return {
        key: (tr.uri || "t") + "-" + i,
        title: tm.title || loc.noTrack,
        sub: tm.artist_name || loc.noArtist,
        art: getItemArt(tr) || art,
        dur: fmt(getItemDurationMs(tr)),
        active: i === 0,
        onClick: function () { playTrackItem(tr, i === 0, state.contextUri); }
      };
    });

  function openArtwork() {
    if (!art || !Spicetify.PopupModal) return;
    Spicetify.PopupModal.display({
      title: loc.artworkModal,
      content:
        '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px;">' +
        '<img src="' + art + '" style="width:300px;height:300px;object-fit:cover;border-radius:6px;border:3px solid #542134;" />' +
        '<strong>' + title + '</strong><span style="opacity:0.75;">' + artist + '</span></div>'
    });
  }

  function toggleLang() {
    var next = (loc.tabQueue === "Sıra") ? "en-US" : "tr-TR";
    try {
      window.localStorage.setItem("smt:locale", next);
      window.dispatchEvent(new CustomEvent("smt:locale-changed", { detail: { locale: next } }));
    } catch (_err) {}
    setLoc(getLoc());
  }

  return React.createElement(
    "div",
    { className: "cp-canvas" + (state.isPlaying ? "" : " cp-is-paused") },
    React.createElement(
      "button",
      {
        type: "button",
        title: "TR / EN",
        onClick: toggleLang,
        style: {
          position: "absolute",
          top: "18px",
          left: "18px",
          zIndex: 12,
          padding: "5px 11px",
          borderRadius: "7px",
          border: "2px solid #542134",
          background: "#fae2e5",
          color: "#542134",
          fontFamily: "'Silkscreen','Consolas',monospace",
          fontSize: "10.5px",
          fontWeight: 800,
          boxShadow: "2px 3px 0 #140610",
          cursor: "pointer"
        }
      },
      loc.tabQueue === "Sıra" ? "TR · EN" : "EN · TR"
    ),
    React.createElement(
      "div",
      { className: "cp-desk-grid" },
      // SOL ANA CUPID OYNATICI PENCERESI
      React.createElement(
        "section",
        { className: "cp-window" },
        bowSvg,
        React.createElement(
          "div",
          { className: "cp-win-titlebar" },
          React.createElement("div", { className: "cp-win-title" }, loc.windowTitle),
          React.createElement(
            "div",
            { className: "cp-win-controls" },
            React.createElement("button", {
              type: "button",
              className: "cp-win-btn",
              title: "Tema Seçici",
              onClick: function () { if (typeof window.__smtOpenSwitcher === "function") window.__smtOpenSwitcher(); }
            }, "⚙"),
            React.createElement("button", { type: "button", className: "cp-win-btn", title: loc.pause, onClick: function () { if (Spicetify.Player) Spicetify.Player.pause(); } }, "—"),
            React.createElement("button", { type: "button", className: "cp-win-btn", title: loc.openAlbum, onClick: function () { if (albumUri) navigateToUri(albumUri); } }, "□"),
            React.createElement("button", { type: "button", className: "cp-win-btn", title: "Geri", onClick: function () { if (Spicetify.Platform && Spicetify.Platform.History) Spicetify.Platform.History.goBack(); } }, "×")
          )
        ),
        React.createElement(
          "div",
          {
            className: "cp-scene-frame",
            title: state.isPlaying ? loc.pause : loc.play,
            onClick: function () { if (Spicetify.Player) Spicetify.Player.togglePlay(); }
          },
          roomImgUrl ? React.createElement("img", { className: "cp-scene-img", src: roomImgUrl, alt: "" }) : null,
          React.createElement(
            "div",
            { className: "cp-scene-fx" },
            React.createElement("span", { className: "cp-fx-record-sheen" }),
            React.createElement("span", { className: "cp-fx-note cp-fx-note-1" }, "♪"),
            React.createElement("span", { className: "cp-fx-note cp-fx-note-2" }, "♫"),
            React.createElement("span", { className: "cp-fx-note cp-fx-note-3" }, "♥"),
            React.createElement("span", { className: "cp-fx-sparkle cp-fx-sp-1" }),
            React.createElement("span", { className: "cp-fx-sparkle cp-fx-sp-2" }),
            React.createElement("span", { className: "cp-fx-sparkle cp-fx-sp-3" })
          ),
          React.createElement(
            "div",
            { className: "cp-scene-badge" },
            React.createElement("span", { className: "cp-scene-badge-dot" }),
            React.createElement("span", null, state.isPlaying ? loc.statusPlaying : loc.statusPaused)
          )
        ),
        React.createElement("div", { className: "cp-corner-hearts" }, React.createElement("span", null, "♥"), React.createElement("span", null, "♥")),
        React.createElement(
          "div",
          { className: "cp-track-card" },
          React.createElement("div", { className: "cp-cover-box" }, art ? React.createElement("img", { src: art, alt: "" }) : null),
          React.createElement(
            "div",
            { className: "cp-track-meta" },
            React.createElement("div", { className: "cp-now-tag" }, loc.nowPlaying),
            React.createElement("div", { className: "cp-track-title" }, title),
            React.createElement("div", { className: "cp-track-artist" }, loc.byPrefix + " " + artist)
          ),
          React.createElement(
            "button",
            {
              type: "button",
              className: "cp-heart-btn" + (state.isLiked ? " cp-is-liked" : ""),
              onClick: function () {
                if (Spicetify.Player && typeof Spicetify.Player.toggleHeart === "function") {
                  Spicetify.Player.toggleHeart();
                  window.setTimeout(function () { setState(readState()); }, 150);
                }
              }
            },
            state.isLiked ? "♥" : "♡"
          )
        ),
        React.createElement(
          "div",
          { className: "cp-transport-row" },
          React.createElement("button", { type: "button", className: "cp-pixel-btn", title: loc.prev, onClick: function () { if (Spicetify.Player) Spicetify.Player.back(); } }, iconPrev),
          React.createElement("button", { type: "button", className: "cp-pixel-btn cp-is-main", title: state.isPlaying ? loc.pause : loc.play, onClick: function () { if (Spicetify.Player) Spicetify.Player.togglePlay(); } }, state.isPlaying ? iconPause : iconPlay),
          React.createElement("button", { type: "button", className: "cp-pixel-btn", title: loc.next, onClick: function () { if (Spicetify.Player) Spicetify.Player.next(); } }, iconNext)
        ),
        React.createElement(
          "div",
          { className: "cp-progress-block" },
          React.createElement(
            "div",
            {
              className: "cp-star-track",
              onClick: function (ev) {
                if (!Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
                var rect = ev.currentTarget.getBoundingClientRect();
                var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
                Spicetify.Player.seek(ratio);
                window.setTimeout(function () { setState(readState()); }, 120);
              }
            },
            React.createElement("div", { className: "cp-star-fill", style: { width: (state.pct * 100).toFixed(2) + "%" } }),
            React.createElement("span", { className: "cp-star-thumb", style: { left: (state.pct * 100).toFixed(2) + "%" } }, starSvg)
          ),
          React.createElement(
            "div",
            { className: "cp-time-row" },
            React.createElement("span", null, fmt(state.elapsed) || "0:00"),
            React.createElement("span", null, fmt(state.duration) || "0:00")
          )
        ),
        bottomHeartSvg
      ),
      // SAG TAMAMLAYICI SIRA & LISTELER PENCERESI
      React.createElement(
        "section",
        { className: "cp-window cp-queue-window" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "div",
            { className: "cp-win-titlebar" },
            React.createElement("div", { className: "cp-win-title" }, loc.queueWindowTitle),
            React.createElement("span", { style: { fontSize: "11px", fontWeight: 700, color: "#8A4E62" } }, state.isPlaying ? "★ " + loc.statusPlaying : "· " + loc.statusPaused)
          ),
          React.createElement(
            "div",
            { className: "cp-user-strip" },
            React.createElement("span", null, React.createElement("strong", null, userName), " · ", loc.userDeckSuffix),
            React.createElement("span", null, "♡ ", state.tracks.length)
          ),
          React.createElement(
            "div",
            { className: "cp-tabs-bar" },
            React.createElement("button", { type: "button", className: "cp-tab-btn" + (activeTab === 0 ? " cp-is-active" : ""), onClick: function () { setActiveTab(0); } }, loc.tabQueue),
            React.createElement("button", { type: "button", className: "cp-tab-btn" + (activeTab === 1 ? " cp-is-active" : ""), onClick: function () { setActiveTab(1); } }, loc.tabPlaylists)
          ),
          React.createElement(
            "div",
            { className: "cp-queue-list" },
            rows.map(function (r, idx) {
              return React.createElement(
                "button",
                {
                  key: r.key,
                  type: "button",
                  className: "cp-q-row" + (r.active ? " cp-is-active" : ""),
                  onClick: r.onClick
                },
                React.createElement("span", { className: "cp-q-num" }, r.active ? "★" : (idx + 1 < 10 ? "0" : "") + (idx + 1)),
                React.createElement("img", { className: "cp-q-thumb", src: r.art, alt: "" }),
                React.createElement(
                  "span",
                  { className: "cp-q-meta" },
                  React.createElement("div", { className: "cp-q-title" }, r.title),
                  React.createElement("div", { className: "cp-q-sub" }, r.sub)
                ),
                React.createElement("span", { className: "cp-q-dur" }, r.dur)
              );
            })
          )
        ),
        React.createElement(
          "div",
          { className: "cp-footer-actions" },
          React.createElement("button", { type: "button", className: "cp-mini-action", onClick: openArtwork }, "❖ " + loc.seeArtwork),
          albumUri ? React.createElement("button", { type: "button", className: "cp-mini-action", onClick: function () { navigateToUri(albumUri); } }, "♫ " + loc.openAlbum) : null
        ),
        bottomHeartSvg
      )
    )
  );
}
