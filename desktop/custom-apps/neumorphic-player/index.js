/* AURALOOM — Spicetify Custom App: neumorphic-player (THEME 03: Neumorphic Rev 2)
 *  - Tek Parca Yatay Yumusak Konsol + Floating Album Cards + 2x2 Dokunsal Sira Karolari
 *  - Vinyl ve Cupid'den tamamen ayri mimari, gercek Spotify Player/Queue/RootlistAPI entegrasyonu
 */
// eslint-disable-next-line no-unused-vars
function render() {
  var React = Spicetify.React;
  return React.createElement(NeumorphicPlayerApp);
}

function NeumorphicPlayerApp() {
  var React = Spicetify.React;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var LOCALES = {
    "tr-TR": {
      playerTitle: "Müzik Çalar",
      modeDeck: "Oynatıcı",
      modeCards: "Albüm Kartları",
      modeLibrary: "Kitaplık",
      floatingLabel: "Yüzen Albüm Kartları",
      upNextLabel: "Sıradaki Dokunsal Parçalar",
      galleryLabel: "Koleksiyonundan Kartlar",
      libraryLabel: "Çalma Listelerin",
      navNowPlaying: "Oynatıcı",
      navHome: "Ana Sayfa",
      navProfile: "Profil",
      shareBtn: "Paylaş",
      shareCopied: "Parça bağlantısı kopyalandı",
      openAlbum: "Albüme Git",
      seeArtwork: "Kapağı Gör",
      play: "Çal",
      pause: "Duraklat",
      prev: "Önceki",
      next: "Sonraki",
      shuffle: "Karıştır",
      repeat: "Yinele",
      like: "Beğen",
      liked: "Beğenildi",
      statusPlaying: "Çalıyor",
      statusPaused: "Duraklatıldı",
      noTrack: "Parça Seçilmedi",
      noArtist: "Dinlemek için bir parça seçin",
      artworkModal: "Albüm Kapağı",
      playlistSub: "Çalma Listesi"
    },
    "en-US": {
      playerTitle: "Play Music",
      modeDeck: "Player",
      modeCards: "Album Cards",
      modeLibrary: "Library",
      floatingLabel: "Floating Album Cards",
      upNextLabel: "Tactile Queue Tiles",
      galleryLabel: "Cards From Your Collection",
      libraryLabel: "Your Playlists",
      navNowPlaying: "Player",
      navHome: "Home",
      navProfile: "Profile",
      shareBtn: "Share",
      shareCopied: "Track link copied",
      openAlbum: "Open Album",
      seeArtwork: "See Artwork",
      play: "Play",
      pause: "Pause",
      prev: "Previous",
      next: "Next",
      shuffle: "Shuffle",
      repeat: "Repeat",
      like: "Like",
      liked: "Liked",
      statusPlaying: "Playing",
      statusPaused: "Paused",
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
    if (!ms || ms <= 0) return "0:00";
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
    var item = data.item || {};
    var meta = item.metadata || {};

    var title = item.name || meta.title || "";
    var artist = (item.artists && item.artists.length)
      ? item.artists.map(function (a) { return a.name; }).join(", ")
      : (meta.artist_name || "");
    var albumName = (item.album && item.album.name) || meta.album_title || "";
    var albumUri = (item.album && item.album.uri) || meta.album_uri || "";
    var cover = getItemArt(item);

    var tracks = [];
    if (title) {
      tracks.push({
        uri: item.uri || "",
        uid: item.uid || "",
        title: title,
        artist: artist,
        album: albumName,
        albumUri: albumUri,
        durationMs: Number(p.getDuration ? p.getDuration() : 0) || getItemDurationMs(item),
        cover: cover,
        active: true
      });
    }

    var q = (Spicetify.Queue && Spicetify.Queue.nextTracks) || [];
    for (var i = 0; i < q.length && tracks.length < 8; i++) {
      var ctx = q[i] && q[i].contextTrack;
      if (!ctx) continue;
      var cm = ctx.metadata || {};
      var tName = cm.title || ctx.name || "";
      if (!tName) continue;
      tracks.push({
        uri: ctx.uri || "",
        uid: ctx.uid || "",
        title: tName,
        artist: cm.artist_name || "",
        album: cm.album_title || "",
        albumUri: cm.album_uri || "",
        durationMs: getItemDurationMs(ctx),
        cover: getItemArt(ctx) || cover,
        active: false
      });
    }

    var playing = false;
    var liked = false;
    var shuffle = false;
    var repeat = 0;
    var progress = 0;
    var duration = 0;
    var pct = 0;
    try {
      playing = typeof p.isPlaying === "function" ? !!p.isPlaying() : false;
      liked = typeof p.getHeart === "function" ? !!p.getHeart() : false;
      shuffle = typeof p.getShuffle === "function" ? !!p.getShuffle() : false;
      repeat = typeof p.getRepeat === "function" ? Number(p.getRepeat()) || 0 : 0;
      progress = typeof p.getProgress === "function" ? Number(p.getProgress()) || 0 : 0;
      duration = typeof p.getDuration === "function" ? Number(p.getDuration()) || 0 : 0;
      pct = typeof p.getProgressPercent === "function" ? Number(p.getProgressPercent()) || 0 : 0;
    } catch (_err) {}

    return {
      uri: item.uri || "",
      contextUri: data.context_uri || "",
      title: title,
      artist: artist,
      albumName: albumName,
      albumUri: albumUri,
      cover: cover,
      tracks: tracks,
      playing: playing,
      liked: liked,
      shuffle: shuffle,
      repeat: repeat,
      progress: progress,
      duration: duration,
      pct: Math.max(0, Math.min(1, pct))
    };
  }

  var stateTuple = useState(readState);
  var st = stateTuple[0];
  var setSt = stateTuple[1];

  var modeTuple = useState("deck");
  var mode = modeTuple[0];
  var setMode = modeTuple[1];

  var userTuple = useState({ name: "Spotify", uri: "" });
  var userInfo = userTuple[0];
  var setUserInfo = userTuple[1];

  var playlistsTuple = useState([]);
  var playlists = playlistsTuple[0];
  var setPlaylists = playlistsTuple[1];

  var artOpenTuple = useState(false);
  var artOpen = artOpenTuple[0];
  var setArtOpen = artOpenTuple[1];

  var locTuple = useState(getLoc);
  var loc = locTuple[0];
  var setLoc = locTuple[1];

  useEffect(function () {
    function sync() { setSt(readState()); }
    function onLocale() { setLoc(getLoc()); }
    if (Spicetify.Player && typeof Spicetify.Player.addEventListener === "function") {
      Spicetify.Player.addEventListener("songchange", sync);
      Spicetify.Player.addEventListener("onplaypause", sync);
      Spicetify.Player.addEventListener("onprogress", sync);
    }
    window.addEventListener("smt:locale-changed", onLocale);
    var timer = window.setInterval(sync, 700);
    return function () {
      window.clearInterval(timer);
      window.removeEventListener("smt:locale-changed", onLocale);
      if (Spicetify.Player && typeof Spicetify.Player.removeEventListener === "function") {
        Spicetify.Player.removeEventListener("songchange", sync);
        Spicetify.Player.removeEventListener("onplaypause", sync);
        Spicetify.Player.removeEventListener("onprogress", sync);
      }
    };
  }, []);

  useEffect(function () {
    var alive = true;
    if (Spicetify.Platform && Spicetify.Platform.UserAPI && typeof Spicetify.Platform.UserAPI.getUser === "function") {
      Spicetify.Platform.UserAPI.getUser().then(function (u) {
        if (alive && u) {
          setUserInfo({ name: u.displayName || u.username || "Spotify", uri: u.uri || "" });
        }
      }).catch(function () {});
    }
    if (Spicetify.Platform && Spicetify.Platform.RootlistAPI && typeof Spicetify.Platform.RootlistAPI.getContents === "function") {
      Spicetify.Platform.RootlistAPI.getContents({ limit: 12 }).then(function (res) {
        if (!alive || !res || !res.items) return;
        var out = [];
        for (var i = 0; i < res.items.length && out.length < 6; i++) {
          var it = res.items[i];
          if (!it || !it.uri) continue;
          var img = (it.images && it.images[0] && it.images[0].url) ? resolveImg(it.images[0].url) : "";
          out.push({ uri: it.uri, name: it.name || loc.playlistSub, cover: img });
        }
        setPlaylists(out);
      }).catch(function () {});
    }
    return function () { alive = false; };
  }, []);

  function playTrack(track) {
    if (!track || !track.uri) return;
    try {
      var origin = Spicetify.Player && Spicetify.Player.origin;
      if (origin && track.uid && typeof origin.skipToNext === "function") {
        origin.skipToNext({ uri: track.uri, uid: track.uid }).catch(function () {
          if (typeof Spicetify.Player.playUri === "function") Spicetify.Player.playUri(track.uri);
        });
        return;
      }
      if (origin && st.contextUri && typeof origin.play === "function") {
        origin.play({ uri: st.contextUri }, {}, { skipTo: track.uid ? { uid: track.uid } : { uri: track.uri } }).catch(function () {
          if (typeof Spicetify.Player.playUri === "function") Spicetify.Player.playUri(track.uri);
        });
        return;
      }
      if (Spicetify.Player && typeof Spicetify.Player.playUri === "function") {
        Spicetify.Player.playUri(track.uri);
      }
    } catch (_err) {}
  }

  function handleSeek(ev) {
    if (!Spicetify.Player || typeof Spicetify.Player.seek !== "function") return;
    var rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    Spicetify.Player.seek(Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)));
    setSt(readState());
  }

  function handleShare() {
    if (!st.uri) return;
    var parts = st.uri.split(":");
    var url = parts.length >= 3 ? ("https://open.spotify.com/" + parts[1] + "/" + parts[2]) : st.uri;
    try {
      if (Spicetify.Platform && Spicetify.Platform.ClipboardAPI && typeof Spicetify.Platform.ClipboardAPI.copy === "function") {
        Spicetify.Platform.ClipboardAPI.copy(url);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url);
      }
      if (typeof Spicetify.showNotification === "function") {
        Spicetify.showNotification(loc.shareCopied);
      }
    } catch (_err) {}
  }

  function pushRoute(path) {
    if (Spicetify.Platform && Spicetify.Platform.History && typeof Spicetify.Platform.History.push === "function") {
      Spicetify.Platform.History.push(path);
    }
  }

  /* 3 farkli kapaktan olusan Floating Album Cards listesi (tekrarsiz) */
  function buildFloatingCards() {
    var seen = {};
    var pool = [];
    for (var i = 0; i < st.tracks.length; i++) {
      var tr = st.tracks[i];
      if (!tr.cover || seen[tr.cover]) continue;
      seen[tr.cover] = true;
      pool.push({
        cover: tr.cover,
        title: tr.title,
        sub: tr.artist,
        track: tr,
        uri: tr.albumUri || tr.uri,
        isCurrent: tr.active
      });
      if (pool.length >= 3) break;
    }
    for (var j = 0; j < playlists.length && pool.length < 3; j++) {
      var pl = playlists[j];
      if (!pl.cover || seen[pl.cover]) continue;
      seen[pl.cover] = true;
      pool.push({
        cover: pl.cover,
        title: pl.name,
        sub: loc.playlistSub,
        track: null,
        uri: pl.uri,
        isCurrent: false
      });
    }
    // Ortaya aktif parcayi koy: [sol, orta(aktif), sag]
    if (pool.length === 3) return [pool[1], pool[0], pool[2]];
    return pool;
  }

  var floatingCards = buildFloatingCards();
  var queueTiles = st.tracks.slice(0, 4);

  var notesBadgeSvg = React.createElement("svg", { viewBox: "0 0 32 32", width: 32, height: 32, fill: "none" },
    React.createElement("path", { d: "M12 22V9l9-2v12", stroke: "#283631", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" }),
    React.createElement("circle", { cx: 9.5, cy: 22, r: 2.8, fill: "#283631" }),
    React.createElement("circle", { cx: 18.5, cy: 19.2, r: 2.6, fill: "#283631" }),
    React.createElement("path", { d: "M24 18V12.5l3.5-.8v4.8", stroke: "#5c756e", strokeWidth: 1.7, strokeLinecap: "round" }),
    React.createElement("circle", { cx: 22.8, cy: 18, r: 1.5, fill: "#5c756e" })
  );

  var eqBadgeSvg = React.createElement("svg", { viewBox: "0 0 28 24", width: 25, height: 21, fill: "currentColor" },
    React.createElement("rect", { x: 2, y: st.playing ? 12 : 14, width: 4, height: st.playing ? 9 : 7, rx: 1 }),
    React.createElement("rect", { x: 8, y: st.playing ? 7 : 10, width: 4, height: st.playing ? 14 : 11, rx: 1 }),
    React.createElement("rect", { x: 14, y: st.playing ? 3 : 7, width: 4, height: st.playing ? 18 : 14, rx: 1 }),
    React.createElement("rect", { x: 20, y: st.playing ? 9 : 12, width: 4, height: st.playing ? 12 : 9, rx: 1 })
  );

  var albumBadgeSvg = React.createElement("svg", { viewBox: "0 0 24 24", width: 19, height: 19, fill: "none", stroke: "currentColor", strokeWidth: 2 },
    React.createElement("circle", { cx: 12, cy: 12, r: 8.5 }),
    React.createElement("circle", { cx: 12, cy: 12, r: 2.5, fill: "currentColor" })
  );

  var prevSvg = React.createElement("svg", { viewBox: "0 0 24 24", width: 17, height: 17, fill: "currentColor" },
    React.createElement("polygon", { points: "11,6 4,12 11,18" }),
    React.createElement("polygon", { points: "19,6 12,12 19,18" })
  );

  var nextSvg = React.createElement("svg", { viewBox: "0 0 24 24", width: 17, height: 17, fill: "currentColor" },
    React.createElement("polygon", { points: "5,6 12,12 5,18" }),
    React.createElement("polygon", { points: "13,6 20,12 13,18" })
  );

  var playPauseSvg = st.playing
    ? React.createElement("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor" },
        React.createElement("rect", { x: 6, y: 5, width: 4.2, height: 14, rx: 1.2 }),
        React.createElement("rect", { x: 13.8, y: 5, width: 4.2, height: 14, rx: 1.2 })
      )
    : React.createElement("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor" },
        React.createElement("polygon", { points: "8,5 19,12 8,19" })
      );

  /* Sag Bolge Icerigi: Modlara gore 3 ozgun gorunum */
  var rightZone;
  if (mode === "cards") {
    var cardPool = playlists.length ? playlists : st.tracks.slice(0, 6).map(function (t) {
      return { uri: t.albumUri || t.uri, name: t.album || t.title, cover: t.cover, sub: t.artist };
    });
    rightZone = React.createElement("div", { className: "nm-right-deck" },
      React.createElement("div", { className: "nm-section-label" },
        React.createElement("span", null, loc.galleryLabel),
        React.createElement("span", null, cardPool.length + " kart")
      ),
      React.createElement("div", { className: "nm-gallery-grid" },
        cardPool.map(function (c, idx) {
          return React.createElement("button", {
            key: (c.uri || c.name) + "-" + idx,
            type: "button",
            className: "nm-float-card",
            onClick: function () { navigateToUri(c.uri); }
          },
            c.cover ? React.createElement("img", { className: "nm-float-art", src: c.cover, alt: c.name }) : null,
            React.createElement("div", { className: "nm-float-title" }, c.name),
            React.createElement("div", { className: "nm-float-sub" }, c.sub || loc.playlistSub)
          );
        })
      )
    );
  } else if (mode === "library") {
    rightZone = React.createElement("div", { className: "nm-right-deck" },
      React.createElement("div", { className: "nm-section-label" },
        React.createElement("span", null, loc.libraryLabel),
        React.createElement("span", null, playlists.length + " liste")
      ),
      React.createElement("div", { className: "nm-tile-grid" },
        playlists.map(function (pl, idx) {
          return React.createElement("button", {
            key: pl.uri + "-" + idx,
            type: "button",
            className: "nm-tile",
            onClick: function () { navigateToUri(pl.uri); }
          },
            pl.cover
              ? React.createElement("img", { className: "nm-tile-thumb", src: pl.cover, alt: pl.name })
              : React.createElement("div", { className: "nm-tile-thumb", style: { background: "#43665c" } }),
            React.createElement("div", { className: "nm-tile-meta" },
              React.createElement("div", { className: "nm-tile-title" }, pl.name),
              React.createElement("div", { className: "nm-tile-sub" }, loc.playlistSub)
            ),
            React.createElement("span", { className: "nm-tile-dur" }, "→")
          );
        })
      )
    );
  } else {
    rightZone = React.createElement("div", { className: "nm-right-deck" },
      React.createElement("div", { className: "nm-section-label" },
        React.createElement("span", null, loc.floatingLabel),
        React.createElement("span", null, st.albumName || "")
      ),
      React.createElement("div", { className: "nm-floating-stage" },
        floatingCards.map(function (card, idx) {
          var isCenter = floatingCards.length === 3 ? idx === 1 : idx === 0;
          return React.createElement("button", {
            key: card.cover + "-" + idx,
            type: "button",
            className: "nm-float-card " + (isCenter ? "nm-is-center" : "nm-is-side"),
            onClick: function () {
              if (card.track && !card.isCurrent) playTrack(card.track);
              else if (card.uri) navigateToUri(card.uri);
            }
          },
            React.createElement("img", { className: "nm-float-art", src: card.cover, alt: card.title }),
            React.createElement("div", { className: "nm-float-title" }, card.title),
            React.createElement("div", { className: "nm-float-sub" }, card.sub)
          );
        })
      ),

      React.createElement("div", { className: "nm-section-label" },
        React.createElement("span", null, loc.upNextLabel),
        React.createElement("span", null, st.tracks.length + " parça")
      ),
      React.createElement("div", { className: "nm-tile-grid" },
        queueTiles.map(function (t, i) {
          return React.createElement("button", {
            key: (t.uid || t.uri || t.title) + "-" + i,
            type: "button",
            className: "nm-tile" + (t.active ? " nm-is-active" : ""),
            onClick: function () { if (!t.active) playTrack(t); }
          },
            t.cover
              ? React.createElement("img", { className: "nm-tile-thumb", src: t.cover, alt: t.title })
              : React.createElement("div", { className: "nm-tile-thumb", style: { background: "#43665c" } }),
            React.createElement("div", { className: "nm-tile-meta" },
              React.createElement("div", { className: "nm-tile-title" }, t.title),
              React.createElement("div", { className: "nm-tile-sub" }, t.artist)
            ),
            React.createElement("span", { className: "nm-tile-dur" }, t.durationMs ? fmt(t.durationMs) : "")
          );
        })
      )
    );
  }

  function toggleLang() {
    var next = (loc.modeDeck === "Oynatıcı") ? "en-US" : "tr-TR";
    try {
      window.localStorage.setItem("smt:locale", next);
      window.dispatchEvent(new CustomEvent("smt:locale-changed", { detail: { locale: next } }));
    } catch (_err) {}
    setLoc(getLoc());
  }

  return React.createElement("div", { className: "nm-canvas" + (st.playing ? "" : " nm-is-paused") },
    React.createElement("button", {
      type: "button",
      title: "TR / EN",
      onClick: toggleLang,
      style: {
        position: "absolute",
        top: "16px",
        left: "18px",
        zIndex: 12,
        padding: "6px 12px",
        borderRadius: "999px",
        border: "1px solid rgba(255,255,255,0.65)",
        background: "linear-gradient(145deg,#e5eee9,#d2ddd8)",
        color: "#23302c",
        fontSize: "11px",
        fontWeight: 800,
        boxShadow: "-3px -3px 7px rgba(248,253,251,0.82), 4px 4px 9px rgba(136,154,147,0.34)",
        cursor: "pointer"
      }
    }, loc.modeDeck === "Oynatıcı" ? "TR · EN" : "EN · TR"),
    React.createElement("section", { className: "nm-console", "aria-label": loc.playerTitle },
      React.createElement("div", { className: "nm-oct-anchor", "aria-hidden": "true" },
        React.createElement("div", { className: "nm-oct-wrap" },
          React.createElement("div", { className: "nm-oct nm-oct-lg" }, notesBadgeSvg)
        ),
        React.createElement("div", { className: "nm-oct-wrap" },
          React.createElement("div", { className: "nm-oct nm-oct-xs" })
        )
      ),

      /* UST MOD SERIDI */
      React.createElement("header", { className: "nm-console-header" },
        React.createElement("div", { className: "nm-brand-group" },
          React.createElement("span", { className: "nm-brand-title" }, loc.playerTitle),
          React.createElement("span", { className: "nm-brand-user" }, "• " + userInfo.name)
        ),
        React.createElement("div", { className: "nm-mode-pills", role: "tablist" },
          React.createElement("button", {
            type: "button",
            className: "nm-mode-btn" + (mode === "deck" ? " nm-is-active" : ""),
            onClick: function () { setMode("deck"); }
          }, loc.modeDeck),
          React.createElement("button", {
            type: "button",
            className: "nm-mode-btn" + (mode === "cards" ? " nm-is-active" : ""),
            onClick: function () { setMode("cards"); }
          }, loc.modeCards),
          React.createElement("button", {
            type: "button",
            className: "nm-mode-btn" + (mode === "library" ? " nm-is-active" : ""),
            onClick: function () { setMode("library"); }
          }, loc.modeLibrary)
        ),
        React.createElement("div", { className: "nm-header-right" },
          React.createElement("span", { className: "nm-status-chip" }, st.playing ? ("● " + loc.statusPlaying) : ("○ " + loc.statusPaused))
        )
      ),

      /* ANA ASIMETRIK GOVDE */
      React.createElement("div", { className: "nm-console-body" },
        /* SOL: GOMULU DAIRESEL ALBUM HAVUZU & DAIRESEL KONTROLLER */
        React.createElement("div", { className: "nm-left-stage" },
          React.createElement("div", { className: "nm-well-stage" },
            React.createElement("div", {
              className: "nm-album-well",
              role: "button",
              tabIndex: 0,
              title: st.playing ? loc.pause : loc.play,
              onClick: function () { if (Spicetify.Player) Spicetify.Player.togglePlay(); }
            },
              React.createElement("div", { className: "nm-album-disc" },
                st.cover ? React.createElement("img", { src: st.cover, alt: st.title || loc.noTrack }) : null
              )
            ),
            React.createElement("div", { className: "nm-side-octs" },
              React.createElement("div", { className: "nm-oct-btn-wrap" },
                React.createElement("button", {
                  type: "button",
                  className: "nm-oct-btn nm-oct-btn-md",
                  title: loc.modeDeck,
                  onClick: function () { pushRoute("/queue"); }
                }, eqBadgeSvg)
              ),
              React.createElement("div", { className: "nm-oct-btn-wrap" },
                React.createElement("button", {
                  type: "button",
                  className: "nm-oct-btn nm-oct-btn-sm",
                  title: loc.openAlbum,
                  onClick: function () { if (st.albumUri) navigateToUri(st.albumUri); }
                }, albumBadgeSvg)
              )
            )
          ),

          React.createElement("div", { className: "nm-track-info" },
            React.createElement("div", { className: "nm-track-title" }, st.title || loc.noTrack),
            React.createElement("div", { className: "nm-track-artist" }, st.artist || loc.noArtist)
          ),

          React.createElement("div", { className: "nm-progress-section" },
            React.createElement("div", { className: "nm-time-row" },
              React.createElement("span", null, fmt(st.progress)),
              React.createElement("span", null, fmt(st.duration))
            ),
            React.createElement("div", { className: "nm-progress-rail", onClick: handleSeek },
              React.createElement("div", { className: "nm-progress-fill", style: { width: (st.pct * 100).toFixed(2) + "%" } })
            )
          ),

          React.createElement("div", { className: "nm-controls-row" },
            React.createElement("button", {
              type: "button",
              className: "nm-ctrl-sub" + (st.repeat > 0 ? " nm-is-on" : ""),
              title: loc.repeat,
              onClick: function () { if (Spicetify.Player && Spicetify.Player.toggleRepeat) Spicetify.Player.toggleRepeat(); }
            },
              React.createElement("svg", { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round" },
                React.createElement("polyline", { points: "17 1 21 5 17 9" }),
                React.createElement("path", { d: "M3 11V9a4 4 0 0 1 4-4h14" }),
                React.createElement("polyline", { points: "7 23 3 19 7 15" }),
                React.createElement("path", { d: "M21 13v2a4 4 0 0 1-4 4H3" })
              )
            ),
            React.createElement("button", {
              type: "button",
              className: "nm-circle-btn nm-circle-btn-side",
              title: loc.prev,
              onClick: function () { if (Spicetify.Player) Spicetify.Player.back(); }
            }, React.createElement("span", { className: "nm-circle-ring-sm" }, prevSvg)),
            React.createElement("button", {
              type: "button",
              className: "nm-circle-btn nm-circle-btn-main",
              title: st.playing ? loc.pause : loc.play,
              onClick: function () { if (Spicetify.Player) Spicetify.Player.togglePlay(); }
            }, React.createElement("span", { className: "nm-circle-ring" }, playPauseSvg)),
            React.createElement("button", {
              type: "button",
              className: "nm-circle-btn nm-circle-btn-side",
              title: loc.next,
              onClick: function () { if (Spicetify.Player) Spicetify.Player.next(); }
            }, React.createElement("span", { className: "nm-circle-ring-sm" }, nextSvg)),
            React.createElement("button", {
              type: "button",
              className: "nm-ctrl-sub" + (st.shuffle ? " nm-is-on" : ""),
              title: loc.shuffle,
              onClick: function () { if (Spicetify.Player && Spicetify.Player.toggleShuffle) Spicetify.Player.toggleShuffle(); }
            },
              React.createElement("svg", { viewBox: "0 0 24 24", width: 17, height: 17, fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round" },
                React.createElement("polyline", { points: "16 3 21 3 21 8" }),
                React.createElement("line", { x1: 4, y1: 20, x2: 21, y2: 3 }),
                React.createElement("polyline", { points: "21 16 21 21 16 21" }),
                React.createElement("line", { x1: 15, y1: 15, x2: 21, y2: 21 }),
                React.createElement("line", { x1: 4, y1: 4, x2: 9, y2: 9 })
              )
            )
          )
        ),

        /* SAG: YUZEN ALBUM KARTLARI + 2x2 KAROLAR / GALERI / KITAPLIK */
        rightZone
      ),

      /* KONSOL ALT DOCK & HIZLI AKSIYONLAR */
      React.createElement("footer", { className: "nm-console-footer" },
        React.createElement("div", { className: "nm-bottom-dock" },
          React.createElement("button", {
            type: "button",
            className: "nm-dock-tile" + (mode === "deck" ? " nm-is-current" : ""),
            title: loc.navNowPlaying,
            onClick: function () { setMode("deck"); }
          },
            React.createElement("svg", { viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" },
              React.createElement("path", { d: "M9 18V5l12-2v13" }),
              React.createElement("circle", { cx: 6, cy: 18, r: 3, fill: "currentColor" }),
              React.createElement("circle", { cx: 18, cy: 16, r: 3, fill: "currentColor" })
            )
          ),
          React.createElement("button", {
            type: "button",
            className: "nm-dock-tile",
            title: loc.navHome,
            onClick: function () { pushRoute("/"); }
          },
            React.createElement("svg", { viewBox: "0 0 24 24", width: 19, height: 19, fill: "currentColor" },
              React.createElement("path", { d: "M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" })
            )
          ),
          React.createElement("button", {
            type: "button",
            className: "nm-dock-tile",
            title: loc.navProfile,
            onClick: function () {
              if (userInfo.uri) navigateToUri(userInfo.uri);
              else pushRoute("/collection/tracks");
            }
          },
            React.createElement("svg", { viewBox: "0 0 24 24", width: 19, height: 19, fill: "currentColor" },
              React.createElement("circle", { cx: 12, cy: 8, r: 4 }),
              React.createElement("path", { d: "M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" })
            )
          )
        ),

        React.createElement("div", { className: "nm-footer-pills" },
          React.createElement("button", {
            type: "button",
            className: "nm-pill-btn" + (st.liked ? " nm-is-liked" : ""),
            onClick: function () { if (Spicetify.Player) Spicetify.Player.toggleHeart(); }
          }, (st.liked ? "♥ " : "♡ ") + (st.liked ? loc.liked : loc.like)),
          React.createElement("button", {
            type: "button",
            className: "nm-pill-btn",
            onClick: handleShare
          }, "↗ " + loc.shareBtn),
          React.createElement("button", {
            type: "button",
            className: "nm-pill-btn",
            onClick: function () { if (st.cover) setArtOpen(true); }
          }, loc.seeArtwork),
          React.createElement("button", {
            type: "button",
            className: "nm-pill-btn",
            onClick: function () { if (st.albumUri) navigateToUri(st.albumUri); }
          }, loc.openAlbum + " →")
        )
      )
    ),

    /* ALBUM KAPAGI MODALI */
    artOpen ? React.createElement("div", {
      className: "smt-modal-backdrop",
      onClick: function (e) { if (e.target === e.currentTarget) setArtOpen(false); }
    },
      React.createElement("div", { className: "smt-modal-panel", style: { maxWidth: 440, padding: 18 } },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
          React.createElement("strong", null, loc.artworkModal),
          React.createElement("button", { type: "button", className: "nm-pill-btn", style: { padding: "5px 12px" }, onClick: function () { setArtOpen(false); } }, "✕")
        ),
        st.cover ? React.createElement("img", { src: st.cover, alt: st.title, style: { width: "100%", borderRadius: 18, display: "block" } }) : null
      )
    ) : null
  );
}
