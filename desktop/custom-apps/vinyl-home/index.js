/* AURALOOM — Spicetify Custom App: vinyl-home (Revision 01.2 — Live Polish)
 * Gercek Spotify UserAPI, RootlistAPI, Queue ve Player verileriyle calisir:
 *  - Gercek kullanici adi & profil fotografi (UserAPI.getUser)
 *  - Gercek parca sureleri (0:00 sorunu giderildi)
 *  - Tekrarsiz 3 farkli album/liste kapagi (sag serit)
 *  - Calisan 3 filtre sekmesi (Siradakiler / Calma Listelerim / Son Plaklar)
 *  - Albume Git + Kapagi Gor + Cal/Duraklat + Begen gercek Spotify kontrolleri
 */
// eslint-disable-next-line no-unused-vars
function render() {
  var React = Spicetify.React;
  return React.createElement(VinylHomeApp);
}

function VinylHomeApp() {
  var React = Spicetify.React;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var LOCALES = {
    "tr-TR": {
      tabs: ["Tümü", "Çalma Listeleri", "Son Plaklar"],
      collection: "KOLEKSİYON",
      sideQueue: "A Yüzü",
      sidePlaylists: "Listeler",
      sideRecent: "Plaklar",
      albumPrefix: "Albüm:",
      info: "Bilgi",
      infoFallback: "Spotify oynatma altyapısı üzerinden doğrudan çalınıyor. Soldaki listeden parça veya çalma listesine geçebilirsiniz.",
      play: "Çal",
      pause: "Duraklat",
      seeArtwork: "Kapağı Gör",
      openAlbum: "Albüme Git",
      statusPlaying: "Çalıyor",
      statusPaused: "Duraklatıldı",
      durationLabel: "Süre",
      contextLabel: "Kaynak",
      queueLabel: "Sırada",
      noTrack: "Parça Seçilmedi",
      noArtist: "Dinlemeye başlamak için bir parça seçin",
      artworkModal: "Albüm Kapağı",
      playlistSub: "Çalma Listesi",
      tracksUnit: " parça"
    },
    "en-US": {
      tabs: ["See All", "Playlists", "Recent Vinyls"],
      collection: "COLLECTION",
      sideQueue: "A side",
      sidePlaylists: "Playlists",
      sideRecent: "Vinyls",
      albumPrefix: "Album:",
      info: "Info",
      infoFallback: "Playing directly through Spotify's playback engine. Pick any track or playlist from the left list.",
      play: "Play",
      pause: "Pause",
      seeArtwork: "See Artwork",
      openAlbum: "Open Album",
      statusPlaying: "Playing",
      statusPaused: "Paused",
      durationLabel: "Duration",
      contextLabel: "Source",
      queueLabel: "Up Next",
      noTrack: "No Track Selected",
      noArtist: "Choose a track to start listening",
      artworkModal: "Album Artwork",
      playlistSub: "Playlist",
      tracksUnit: " tracks"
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
    var fromMeta = Number(m.duration || m.duration_ms || 0);
    return isNaN(fromMeta) ? 0 : fromMeta;
  }

  function formatDuration(ms) {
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
      if (parts.length >= 3) {
        Spicetify.Platform.History.push("/" + parts[1] + "/" + parts[2]);
      }
    } catch (_err) {}
  }

  function playTrackItem(tr, isCurrent, contextUri) {
    if (!tr || !Spicetify.Player) return;
    if (isCurrent) {
      if (typeof Spicetify.Player.togglePlay === "function") Spicetify.Player.togglePlay();
      window.setTimeout(function () { setPState(readPlayerState()); }, 180);
      return;
    }

    var origin = Spicetify.Player.origin || (Spicetify.Platform && Spicetify.Platform.PlayerAPI);
    var uri = tr.uri;
    var uid = tr.uid || (tr.metadata && tr.metadata.uid) || "";

    function tryDirectPlay() {
      if (origin && typeof origin.play === "function") {
        if (contextUri) {
          return Promise.resolve(origin.play({ uri: contextUri }, {}, { skipTo: uid ? { uri: uri, uid: uid } : { uri: uri } }))
            .catch(function () {
              return origin.play({ uri: uri }, {}, {});
            });
        }
        return Promise.resolve(origin.play({ uri: uri }, {}, {}));
      }
      if (typeof Spicetify.Player.playUri === "function") {
        return Promise.resolve(Spicetify.Player.playUri(uri));
      }
      return Promise.resolve();
    }

    var action;
    if (origin && typeof origin.skipToNext === "function" && uri && uid) {
      action = Promise.resolve(origin.skipToNext({ uri: uri, uid: uid })).catch(tryDirectPlay);
    } else {
      action = tryDirectPlay();
    }

    action.finally(function () {
      window.setTimeout(function () { setPState(readPlayerState()); }, 260);
    });
  }

  function readPlayerState() {
    var p = Spicetify.Player || {};
    var data = p.data || {};
    var current = data.item || null;
    var nextRaw = (Spicetify.Queue && Array.isArray(Spicetify.Queue.nextTracks)) ? Spicetify.Queue.nextTracks : [];
    var queueTracks = [];
    if (current) queueTracks.push(current);
    for (var i = 0; i < nextRaw.length && queueTracks.length < 24; i++) {
      var raw = nextRaw[i];
      var ct = raw && raw.contextTrack ? raw.contextTrack : raw;
      if (ct && ct.uri) {
        queueTracks.push({
          uri: ct.uri,
          uid: ct.uid || (raw && raw.uid) || "",
          duration: ct.duration,
          metadata: ct.metadata || {}
        });
      }
    }
    return {
      current: current,
      queueTracks: queueTracks,
      isPlaying: typeof p.isPlaying === "function" ? !!p.isPlaying() : !data.isPaused,
      isLiked: typeof p.getHeart === "function" ? !!p.getHeart() : false,
      contextName: (data.context && data.context.metadata && (data.context.metadata.context_description || data.context.metadata.title)) || "",
      contextUri: (data.context && data.context.uri) || ""
    };
  }

  var playerPair = useState(readPlayerState);
  var pState = playerPair[0];
  var setPState = playerPair[1];

  var userPair = useState({ name: "Koleksiyon", avatar: "" });
  var userInfo = userPair[0];
  var setUserInfo = userPair[1];

  var playlistsPair = useState([]);
  var playlists = playlistsPair[0];
  var setPlaylists = playlistsPair[1];

  var tabPair = useState(0);
  var activeTab = tabPair[0];
  var setActiveTab = tabPair[1];

  var swapPair = useState(false);
  var isSwapping = swapPair[0];
  var setIsSwapping = swapPair[1];
  var lastUriRef = React.useRef("");

  useEffect(function () {
    var curUri = (pState.current && pState.current.uri) || "";
    if (curUri && lastUriRef.current && curUri !== lastUriRef.current) {
      setIsSwapping(true);
      var t = window.setTimeout(function () { setIsSwapping(false); }, 680);
      lastUriRef.current = curUri;
      return function () { window.clearTimeout(t); };
    }
    if (curUri) lastUriRef.current = curUri;
  }, [pState.current && pState.current.uri]);

  useEffect(function () {
    function sync() {
      setPState(readPlayerState());
    }
    var timer = window.setInterval(sync, 1200);
    if (Spicetify.Player && typeof Spicetify.Player.addEventListener === "function") {
      Spicetify.Player.addEventListener("songchange", sync);
      Spicetify.Player.addEventListener("onplaypause", sync);
    }
    window.addEventListener("smt:locale-changed", sync);

    // Gercek kullanici adi & avatar
    try {
      var uApi = Spicetify.Platform && Spicetify.Platform.UserAPI;
      if (uApi && typeof uApi.getUser === "function") {
        uApi.getUser().then(function (u) {
          if (!u) return;
          setUserInfo({
            name: u.displayName || u.username || "Koleksiyon",
            avatar: (u.images && u.images[0] && u.images[0].url) || ""
          });
        }).catch(function () {});
      }
    } catch (_err) {}

    // Gercek kullanici calma listeleri (RootlistAPI)
    try {
      var rApi = Spicetify.Platform && Spicetify.Platform.RootlistAPI;
      if (rApi && typeof rApi.getContents === "function") {
        rApi.getContents().then(function (res) {
          var items = (res && res.items) ? res.items : [];
          var flat = [];
          for (var i = 0; i < items.length; i++) {
            if (items[i] && items[i].type === "playlist") flat.push(items[i]);
          }
          setPlaylists(flat.slice(0, 12));
        }).catch(function () {});
      }
    } catch (_err2) {}

    return function () {
      window.clearInterval(timer);
      if (Spicetify.Player && typeof Spicetify.Player.removeEventListener === "function") {
        Spicetify.Player.removeEventListener("songchange", sync);
        Spicetify.Player.removeEventListener("onplaypause", sync);
      }
      window.removeEventListener("smt:locale-changed", sync);
    };
  }, []);

  var loc = getLoc();
  var meta = (pState.current && pState.current.metadata) || {};
  var primaryArt = getItemArt(pState.current);
  var albumTitle = meta.album_title || meta.title || loc.noTrack;
  var albumUri = meta.album_uri || "";
  var artistName = meta.artist_name || loc.noArtist;
  var trackDur = formatDuration(getItemDurationMs(pState.current));

  // Sag kapak seridi icin tekrarsiz 3 farkli kapak topla (tiklayinca sayfadan cikmadan direkt calar)
  var coverTiles = [];
  var seenImgs = {};
  function pushCover(art, uri, title, trackObj, isPlaylist) {
    if (!art || seenImgs[art] || coverTiles.length >= 3) return;
    seenImgs[art] = true;
    coverTiles.push({ art: art, uri: uri || "", title: title || "", trackObj: trackObj || null, isPlaylist: !!isPlaylist });
  }
  pushCover(primaryArt, albumUri, albumTitle, pState.current, false);
  for (var qi = 1; qi < pState.queueTracks.length; qi++) {
    var qm = pState.queueTracks[qi].metadata || {};
    pushCover(getItemArt(pState.queueTracks[qi]), qm.album_uri || pState.queueTracks[qi].uri, qm.album_title || qm.title, pState.queueTracks[qi], false);
  }
  for (var pi = 0; pi < playlists.length; pi++) {
    pushCover(getItemArt(playlists[pi]), playlists[pi].uri, playlists[pi].name, null, true);
  }

  // Aktif sekmeye gore sol liste ogeleri
  var leftRows = [];
  var watermarkText = loc.sideQueue;
  if (activeTab === 1 && playlists.length > 0) {
    watermarkText = loc.sidePlaylists;
    leftRows = playlists.slice(0, 5).map(function (pl, idx) {
      return {
        key: pl.uri || "pl-" + idx,
        title: pl.name || loc.playlistSub,
        sub: (pl.owner && pl.owner.displayName) || loc.playlistSub,
        art: getItemArt(pl),
        dur: "",
        active: pState.contextUri && pState.contextUri === pl.uri,
        onClick: function () { navigateToUri(pl.uri); }
      };
    });
  } else if (activeTab === 2) {
    watermarkText = loc.sideRecent;
    var distinctAlbums = [];
    var seenAlbs = {};
    for (var ri = 0; ri < pState.queueTracks.length && distinctAlbums.length < 5; ri++) {
      var tr = pState.queueTracks[ri];
      var tm = tr.metadata || {};
      var aKey = tm.album_uri || tm.album_title || tr.uri;
      if (!seenAlbs[aKey]) {
        seenAlbs[aKey] = true;
        distinctAlbums.push(tr);
      }
    }
    leftRows = distinctAlbums.map(function (tr, idx) {
      var tm = tr.metadata || {};
      return {
        key: "alb-" + (tr.uri || idx),
        title: tm.album_title || tm.title || loc.noTrack,
        sub: tm.artist_name || loc.noArtist,
        art: getItemArt(tr),
        dur: formatDuration(getItemDurationMs(tr)),
        active: idx === 0,
        onClick: function () {
          if (tm.album_uri) navigateToUri(tm.album_uri);
          else if (tr.uri && Spicetify.Player) Spicetify.Player.playUri(tr.uri);
        }
      };
    });
  } else {
    leftRows = pState.queueTracks.slice(0, 5).map(function (tr, idx) {
      var tm = tr.metadata || {};
      return {
        key: (tr.uri || "t") + "-" + idx,
        title: tm.title || loc.noTrack,
        sub: tm.artist_name || loc.noArtist,
        art: getItemArt(tr),
        dur: formatDuration(getItemDurationMs(tr)),
        active: idx === 0,
        onClick: function () {
          playTrackItem(tr, idx === 0, pState.contextUri);
        }
      };
    });
  }

  function openArtwork() {
    if (!primaryArt || !Spicetify.PopupModal) return;
    Spicetify.PopupModal.display({
      title: loc.artworkModal,
      content:
        '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px;">' +
        '<img src="' + primaryArt + '" style="width:320px;height:320px;object-fit:cover;border-radius:4px;border:1px solid #141619;" />' +
        '<strong>' + albumTitle + '</strong><span style="opacity:0.7;">' + artistName + '</span></div>'
    });
  }

  /* Hi-Fi islenmis fircalanmis aluminyum + anotlu celik Technics tarzi S-Tonearm */
  var tonearmEl = React.createElement(
    "svg",
    { className: "vh-tonearm-svg", viewBox: "0 0 210 330", fill: "none" },
    React.createElement(
      "defs",
      null,
      React.createElement(
        "linearGradient",
        { id: "vh-arm-metal", x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
        React.createElement("stop", { offset: "0%", stopColor: "#E8E3D9" }),
        React.createElement("stop", { offset: "45%", stopColor: "#A6A29B" }),
        React.createElement("stop", { offset: "100%", stopColor: "#5C5A57" })
      ),
      React.createElement(
        "radialGradient",
        { id: "vh-gimbal-base", cx: "38%", cy: "35%", r: "65%" },
        React.createElement("stop", { offset: "0%", stopColor: "#3A3E47" }),
        React.createElement("stop", { offset: "58%", stopColor: "#181B20" }),
        React.createElement("stop", { offset: "100%", stopColor: "#0B0C0F" })
      ),
      React.createElement(
        "linearGradient",
        { id: "vh-headshell", x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
        React.createElement("stop", { offset: "0%", stopColor: "#2C3039" }),
        React.createElement("stop", { offset: "100%", stopColor: "#101216" })
      )
    ),
    /* Arka denge agirligi (Counterweight silindiri) */
    React.createElement("rect", {
      x: 132,
      y: 12,
      width: 24,
      height: 36,
      rx: 5,
      transform: "rotate(10 144 30)",
      fill: "#1B1E24",
      stroke: "#8E8A82",
      strokeWidth: 1.4
    }),
    React.createElement("line", { x1: 134, y1: 20, x2: 155, y2: 24, stroke: "#C9C3B8", strokeWidth: 1.2, opacity: 0.65 }),
    React.createElement("line", { x1: 133, y1: 28, x2: 154, y2: 32, stroke: "#C9C3B8", strokeWidth: 1.2, opacity: 0.45 }),
    /* Gimbal Pivot Tabani */
    React.createElement("circle", { cx: 140, cy: 62, r: 28, fill: "url(#vh-gimbal-base)", stroke: "#7A766E", strokeWidth: 1.5 }),
    React.createElement("circle", { cx: 140, cy: 62, r: 20, fill: "none", stroke: "#C8C2B6", strokeWidth: 1.2, opacity: 0.5 }),
    React.createElement("circle", { cx: 140, cy: 62, r: 10, fill: "#262A32", stroke: "#D8D2C6", strokeWidth: 1.6 }),
    React.createElement("circle", { cx: 140, cy: 62, r: 3.5, fill: "#C82B2B" }),
    /* Anti-skate mikro ayar dugmesi */
    React.createElement("circle", { cx: 169, cy: 74, r: 6.5, fill: "#1A1D23", stroke: "#B5AFA4", strokeWidth: 1.2 }),
    React.createElement("circle", { cx: 169, cy: 74, r: 2, fill: "#D4B36A" }),
    /* S-Kavisli Fircalanmis Metal Kol Govdesi (kalin, konik, isik yansimali) */
    React.createElement("path", {
      d: "M138 72 C136 132, 134 176, 114 214 C102 236, 84 252, 62 268",
      stroke: "#0D0F13",
      strokeWidth: 13,
      strokeLinecap: "round",
      opacity: 0.45
    }),
    React.createElement("path", {
      d: "M138 72 C136 132, 134 176, 114 214 C102 236, 84 252, 62 268",
      stroke: "url(#vh-arm-metal)",
      strokeWidth: 9.5,
      strokeLinecap: "round"
    }),
    React.createElement("path", {
      d: "M136 74 C134 132, 132 175, 112 213 C100 235, 83 250, 62 266",
      stroke: "#FAF8F4",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      opacity: 0.72
    }),
    /* Kilitli Metal Yaka (Headshell Collar) */
    React.createElement("rect", {
      x: 61,
      y: 256,
      width: 14,
      height: 12,
      rx: 2,
      transform: "rotate(37 68 262)",
      fill: "#B9B4AA",
      stroke: "#2A2D34",
      strokeWidth: 1.2
    }),
    /* Headshell Parmak Kaldirma Kolu (Finger Lift) */
    React.createElement("path", {
      d: "M64 274 C76 280, 84 288, 86 297",
      stroke: "#C8C2B6",
      strokeWidth: 2.6,
      strokeLinecap: "round"
    }),
    /* Anotlu Kartus & Headshell Govdesi */
    React.createElement("rect", {
      x: 34,
      y: 264,
      width: 28,
      height: 44,
      rx: 4,
      transform: "rotate(37 48 286)",
      fill: "url(#vh-headshell)",
      stroke: "#9C978E",
      strokeWidth: 1.4
    }),
    /* Pirinc Montaj Vidalari & Kirmizi Kartus Ucu */
    React.createElement("circle", { cx: 49, cy: 279, r: 2.2, fill: "#D4B36A" }),
    React.createElement("circle", { cx: 56, cy: 285, r: 2.2, fill: "#D4B36A" }),
    React.createElement("rect", {
      x: 33,
      y: 294,
      width: 16,
      height: 9,
      rx: 2,
      transform: "rotate(37 41 298)",
      fill: "#C82B2B"
    })
  );

  var displayHeaderName = playlists.length > 0 ? userInfo.name + " (" + playlists.length + ")" : userInfo.name;

  function toggleLang() {
    var cur = "en-US";
    try {
      var saved = window.localStorage.getItem("smt:locale");
      if (saved === "tr-TR" || saved === "en-US") cur = saved;
      else {
        var spLoc = (window.Spicetify && Spicetify.Locale && typeof Spicetify.Locale.getLocale === "function" && Spicetify.Locale.getLocale()) || document.documentElement.lang || navigator.language || "";
        if (String(spLoc).toLowerCase().indexOf("tr") === 0) cur = "tr-TR";
      }
      var next = cur === "tr-TR" ? "en-US" : "tr-TR";
      window.localStorage.setItem("smt:locale", next);
      window.dispatchEvent(new CustomEvent("smt:locale-changed", { detail: { locale: next } }));
    } catch (_err) {}
    setPState(readPlayerState());
  }

  var curLangCode = (loc.sideQueue === "A Yüzü") ? "TR" : "EN";

  return React.createElement(
    "div",
    { className: "vh-root" + (pState.isPlaying ? "" : " vh-is-paused") + (isSwapping ? " vh-is-swapping" : "") },
    React.createElement(
      "div",
      { className: "vh-topbar" },
      React.createElement(
        "div",
        { className: "vh-brand-left" },
        React.createElement(
          "button",
          {
            type: "button",
            title: "TR / EN",
            onClick: toggleLang,
            style: {
              padding: "4px 10px",
              borderRadius: "999px",
              border: "1px solid rgba(230,223,209,0.28)",
              background: "rgba(25,28,34,0.88)",
              color: "#f2ede4",
              fontSize: "10.5px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              cursor: "pointer"
            }
          },
          curLangCode === "TR" ? "TR · EN" : "EN · TR"
        )
      ),
      React.createElement("div", { className: "vh-brand-wordmark" }, "vinyl"),
      React.createElement(
        "div",
        { className: "vh-top-right" },
        React.createElement(
          "div",
          { className: "vh-status-pill" },
          React.createElement("span", { className: "vh-status-dot" }),
          React.createElement("span", null, pState.isPlaying ? loc.statusPlaying : loc.statusPaused)
        )
      )
    ),
    React.createElement(
      "div",
      { className: "vh-stage" },
      React.createElement(
        "div",
        { className: "vh-left" },
        React.createElement(
          "div",
          { className: "vh-filter-tabs" },
          loc.tabs.map(function (label, idx) {
            return React.createElement(
              "button",
              {
                key: label,
                type: "button",
                className: "vh-filter-tab" + (activeTab === idx ? " vh-is-active" : ""),
                onClick: function () { setActiveTab(idx); }
              },
              label
            );
          })
        ),
        React.createElement(
          "div",
          { className: "vh-profile-row" },
          userInfo.avatar ? React.createElement("img", { className: "vh-profile-img", src: userInfo.avatar, alt: "" }) : null,
          React.createElement(
            "div",
            null,
            React.createElement(
              "div",
              { className: "vh-profile-name-line" },
              React.createElement("span", null, displayHeaderName),
              React.createElement("span", { className: "vh-pro-tag" }, "LP")
            ),
            React.createElement("div", { className: "vh-profile-sub" }, loc.collection)
          )
        ),
        React.createElement(
          "div",
          { className: "vh-side-watermark-row" },
          React.createElement("div", { className: "vh-side-watermark" }, watermarkText)
        ),
        React.createElement(
          "div",
          { className: "vh-tracklist" + (activeTab === 1 || activeTab === 2 ? " vh-is-sleeves" : "") },
          leftRows.map(function (row, i) {
            return React.createElement(
              "button",
              {
                key: row.key,
                type: "button",
                className: "vh-track-row" + (row.active ? " vh-is-active" : ""),
                onClick: row.onClick
              },
              React.createElement("span", { className: "vh-t-num" }, (i + 1 < 10 ? "0" : "") + (i + 1)),
              React.createElement(
                "span",
                { className: "vh-t-thumb-wrap" },
                React.createElement("img", { className: "vh-t-thumb", src: row.art || primaryArt, alt: "" })
              ),
              React.createElement("span", { className: "vh-t-tri" }, "▶"),
              React.createElement(
                "span",
                { className: "vh-t-meta" },
                React.createElement("div", { className: "vh-t-title" }, row.title),
                React.createElement("div", { className: "vh-t-artist" }, row.sub)
              ),
              row.dur ? React.createElement("span", { className: "vh-t-dur" }, row.dur) : React.createElement("span", { className: "vh-t-dur" }, "")
            );
          })
        )
      ),
      React.createElement(
        "div",
        { className: "vh-center" },
        React.createElement(
          "div",
          {
            className: "vh-platter-ring",
            title: pState.isPlaying ? loc.pause : loc.play,
            onClick: function () {
              if (Spicetify.Player && typeof Spicetify.Player.togglePlay === "function") {
                Spicetify.Player.togglePlay();
                window.setTimeout(function () { setPState(readPlayerState()); }, 160);
              }
            }
          },
          React.createElement(
            "div",
            { className: "vh-vinyl-disc" },
            React.createElement(
              "div",
              { className: "vh-vinyl-label" },
              primaryArt ? React.createElement("img", { src: primaryArt, alt: "" }) : null
            ),
            React.createElement("div", { className: "vh-vinyl-spindle" })
          )
        ),
        tonearmEl
      ),
      React.createElement(
        "div",
        { className: "vh-right" },
        React.createElement(
          "div",
          { className: "vh-cover-strip" },
          coverTiles.map(function (tile, idx) {
            var cls = "vh-cover-tile" + (idx === 0 ? " vh-is-primary" : idx === 2 ? " vh-is-faint" : "");
            return React.createElement(
              "button",
              {
                key: "cov-" + idx,
                type: "button",
                className: cls,
                title: tile.title,
                onClick: function () {
                  if (idx === 0) {
                    if (Spicetify.Player && typeof Spicetify.Player.togglePlay === "function") Spicetify.Player.togglePlay();
                  } else if (tile.trackObj) {
                    playTrackItem(tile.trackObj, false, pState.contextUri);
                  } else if (tile.isPlaylist && tile.uri && Spicetify.Player && typeof Spicetify.Player.playUri === "function") {
                    Spicetify.Player.playUri(tile.uri);
                  }
                }
              },
              React.createElement("img", { src: tile.art, alt: "" })
            );
          })
        ),
        React.createElement("div", { className: "vh-artist-name" }, artistName),
        React.createElement(
          "div",
          { className: "vh-album-row" },
          React.createElement(
            "div",
            { className: "vh-album-title-group" },
            React.createElement("h1", { className: "vh-album-title" }, loc.albumPrefix + " " + albumTitle),
            React.createElement(
              "button",
              {
                type: "button",
                className: "vh-heart-outline" + (pState.isLiked ? " vh-is-liked" : ""),
                onClick: function () {
                  if (Spicetify.Player && typeof Spicetify.Player.toggleHeart === "function") {
                    Spicetify.Player.toggleHeart();
                    setPState(readPlayerState());
                  }
                }
              },
              pState.isLiked ? "♥" : "♡"
            )
          ),
          React.createElement("span", { className: "vh-counter" }, "1 - " + Math.max(1, pState.queueTracks.length))
        ),
        React.createElement(
          "div",
          { className: "vh-meta-divider" },
          trackDur ? React.createElement("div", { className: "vh-meta-cell" }, loc.durationLabel, React.createElement("strong", null, trackDur)) : null,
          React.createElement("div", { className: "vh-meta-cell" }, loc.queueLabel, React.createElement("strong", null, Math.max(0, pState.queueTracks.length - 1) + loc.tracksUnit)),
          pState.contextName ? React.createElement("div", { className: "vh-meta-cell" }, loc.contextLabel, React.createElement("strong", null, pState.contextName)) : null
        ),
        React.createElement("div", { className: "vh-info-heading" }, loc.info),
        React.createElement("p", { className: "vh-info-copy" }, pState.contextName ? (pState.contextName + " — " + loc.infoFallback) : loc.infoFallback),
        React.createElement(
          "div",
          { className: "vh-cta-row" },
          React.createElement(
            "button",
            {
              type: "button",
              className: "vh-btn-white-pill",
              onClick: function () {
                if (Spicetify.Player && typeof Spicetify.Player.togglePlay === "function") {
                  Spicetify.Player.togglePlay();
                }
              }
            },
            pState.isPlaying ? loc.pause : loc.play
          ),
          React.createElement(
            "button",
            { type: "button", className: "vh-btn-text-link", onClick: openArtwork },
            loc.seeArtwork
          ),
          albumUri ? React.createElement(
            "button",
            { type: "button", className: "vh-btn-text-link", onClick: function () { navigateToUri(albumUri); } },
            loc.openAlbum
          ) : null
        )
      )
    )
  );
}
