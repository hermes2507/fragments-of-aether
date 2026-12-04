/* Pharmakon — screens, campaign flow, progress, sound, and the two faces of the jar.
   The game state is one save; the pole (light | dark) chooses which face's cabinets, lore, music and palette
   are shown. Turning the jar keeps your place: the same cabinet and seal index, on the other face. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const imgSrc = (id) => `assets/img/${id}.jpg`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const NUM = ["I", "II", "III", "IV", "V"];

  /* ---------- glyphs (original line art): bright-face realms, dark-face cabinets, and the jar ---------- */
  const GLYPHS = {
    sun: '<circle cx="0" cy="0" r="13"/><circle cx="0" cy="0" r="4" class="fill"/>' +
      Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r1 = 19, r2 = i % 2 ? 26 : 31; return `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}"/>`; }).join(""),
    tree: '<path d="M0 30V-6M0 4L-16 -12M0 -2L14 -16M0 -6L-6 -24M0 -6L6 -26M-16 -12L-26 -14M14 -16L26 -12M0 30L-14 36M0 30L14 36M0 30L0 38"/><circle cx="0" cy="-6" r="30" stroke-dasharray="2 5"/>',
    pyramid: '<path d="M-30 28H30M-26 28V18H26V28M-20 18V8H20V18M-14 8V-2H14V8M-8 -2V-12H8V-2M-3 -12V-20H3V-12M0 28V-20"/><circle cx="0" cy="-28" r="3" class="fill"/>',
    lotus: '<path d="M0 22C-6 10 -6 -6 0 -22C6 -6 6 10 0 22Z M0 22C-12 14 -22 2 -24 -10C-12 -6 -4 6 0 22Z M0 22C12 14 22 2 24 -10C12 -6 4 6 0 22Z M-30 24C-14 30 14 30 30 24"/>',
    moon: '<path d="M10 -26A28 28 0 1 0 10 26A22 22 0 1 1 10 -26Z"/><circle cx="18" cy="-14" r="2.5" class="fill"/><circle cx="24" cy="4" r="1.8" class="fill"/><circle cx="14" cy="16" r="1.4" class="fill"/>',
    star: '<path d="M0 -32L5 -5L32 0L5 5L0 32L-5 5L-32 0L-5 -5Z"/><path d="M0 -18L13 -13L18 0L13 13L0 18L-13 13L-18 0L-13 -13Z" stroke-dasharray="2 3"/><circle r="3" class="fill"/>',
    goblet: '<path d="M-16 -26H16C16 -6 8 2 0 2C-8 2 -16 -6 -16 -26Z M0 2V22 M-12 28H12 M-6 22H6"/><path d="M-12 -16H12" stroke-dasharray="2 3"/><circle cx="6" cy="-21" r="2" class="fill"/>',
    poppy: '<path d="M0 30V6"/><ellipse cx="0" cy="-6" rx="14" ry="12"/><path d="M-12 -14L-8 -22L-3 -15L0 -24L3 -15L8 -22L12 -14"/><path d="M-4 -2V8M4 -2V8M0 -4V10" stroke-dasharray="1.5 3"/><path d="M0 18C-10 14 -18 18 -22 24M0 22C8 18 16 20 20 26"/>',
    leaf: '<path d="M0 -30C18 -16 18 14 0 30C-18 14 -18 -16 0 -30Z"/><path d="M0 -26V34"/><path d="M-6 -16C-10 -4 -10 8 -5 18M6 -16C10 -4 10 8 5 18" stroke-dasharray="2 3"/>',
    pipe: '<path d="M-14 30H14M-10 30C-14 22 -14 14 -6 10H6C14 14 14 22 10 30M-3 10V-2H3V10M3 4H16L22 -2"/><path d="M0 -6C-8 -12 8 -16 0 -22C-6 -26 6 -30 2 -34" stroke-dasharray="3 3"/>',
    eye: '<path d="M-30 0C-18 -18 18 -18 30 0C18 18 -18 18 -30 0Z"/><circle r="9"/><circle r="3.5" class="fill"/><path d="M0 -28V-21M-19 -23L-14 -17M19 -23L14 -17M0 28V21"/>',
    helix: '<path d="M-10 -30C-10 -15 10 -15 10 0C10 15 -10 15 -10 30M10 -30C10 -15 -10 -15 -10 0C-10 15 10 15 10 30"/><path d="M-7 -24H7M-7 -6H7M-7 6H7M-7 24H7" stroke-dasharray="2 2"/>',
    jar: '<path d="M-10 -28H10M-8 -28V-20C-8 -16 -22 -12 -22 4C-22 20 -12 30 0 30C12 30 22 20 22 4C22 -12 8 -16 8 -20V-28M-8 -20C-18 -22 -24 -16 -20 -10M8 -20C18 -22 24 -16 20 -10"/><path d="M-14 4H14" stroke-dasharray="2 3"/><circle cx="0" cy="-34" r="3" class="fill"/>',
  };
  const glyphSVG = (g, size = 64) => `<svg class="glyph" viewBox="-40 -40 80 80" width="${size}" height="${size}" aria-hidden="true">${GLYPHS[g] || ""}</svg>`;

  /* ---------- the two faces: words that change with the pole ---------- */
  const TXT = {
    light: {
      neutral: "cosmos", place: "realm", sealedPlace: "This realm is still sealed. Finish the previous voyage first.",
      introKicker: (r, i) => `${r.culture} · ${r.finale ? "The Jar Unsealed" : "Realm " + (i + 1)}`,
      last: "Set sail", epilogue: "The Sky Made Whole", complete: "Complete the realm", finish: "Finish the voyage",
      star: "#fff4dc",
    },
    dark: {
      neutral: "apothecary", place: "cabinet", sealedPlace: "This cabinet is still sealed. Finish the previous one first.",
      introKicker: (r, i) => `${r.culture} · ${r.finale ? "The Jar" : "Cabinet " + (i + 1)}`,
      last: "Go on", epilogue: "The Label Tells the Truth", complete: "Complete the cabinet", finish: "Close the jar",
      star: "#e4ecc8",
    },
  };

  /* ---------- persistence: one save for both faces (migrates the two old games' saves once) ---------- */
  const KEY = "pharmakon-v2", OLD_KEYS = ["vessel-of-skies-v1", "pharmakon-v1"];
  const fresh = () => ({ levels: {}, sound: true, music: true, musicVol: 0.6, unlockAll: false, seenPrologue: false, seenIntro: {}, pole: "light" });
  let save = fresh();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) save = Object.assign(save, JSON.parse(raw));
    else {
      let found = false;
      for (const k of OLD_KEYS) {
        const o = JSON.parse(localStorage.getItem(k) || "null"); if (!o) continue;
        found = true;
        Object.assign(save.levels, o.levels || {}); Object.assign(save.seenIntro, o.seenIntro || {});
        ["sound", "music", "musicVol"].forEach((f) => { if (o[f] !== undefined) save[f] = o[f]; });
      }
      if (found) localStorage.setItem(KEY, JSON.stringify(save));
    }
  } catch (e) { /* storage unavailable */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };

  /* ---------- the current face ---------- */
  const POLES = window.POLES;
  let pole = "light", REALMS = POLES.light.REALMS, T = TXT.light;
  function setPole(p) {
    pole = p === "dark" ? "dark" : "light";
    REALMS = POLES[pole].REALMS; T = TXT[pole];
    window.REALMS = REALMS; window.EPILOGUE = POLES[pole].EPILOGUE; // what this face shows (also read by the tests)
    document.documentElement.dataset.pole = pole;
    save.pole = pole; persist();
    Music.setPole(pole);
    if (window.Duality) Duality.refresh();
  }

  const allLevels = () => REALMS.flatMap((r) => r.levels);
  const faceLevels = (p) => POLES[p].REALMS.flatMap((r) => r.levels);
  const bothLevels = () => faceLevels("light").concat(faceLevels("dark"));
  const done = (id) => !!save.levels[id];
  const realmDone = (r) => r.levels.every((l) => done(l.id));
  const faceDone = (p) => POLES[p].REALMS.every(realmDone);
  const realmUnlocked = (i) => save.unlockAll || i === 0 || realmDone(REALMS[i - 1]);
  /* quantum pairs (js/duality.js): breaking one twin unseals the other, on the other face */
  const Q = window.Duality || null;
  const crossOpen = (id) => !!Q && Q.twinBroken(id);
  const inOrder = (ri, li) => realmUnlocked(ri) && (save.unlockAll || li === 0 || done(REALMS[ri].levels[li - 1].id));
  const levelUnlocked = (ri, li) => inOrder(ri, li) || crossOpen(REALMS[ri].levels[li].id);
  const realmOpen = (i) => realmUnlocked(i) || REALMS[i].levels.some((l) => crossOpen(l.id));
  const shardCount = (list = allLevels()) => list.filter((l) => done(l.id)).length;
  const starCount = (list = allLevels()) => list.reduce((s, l) => s + (save.levels[l.id]?.stars || 0), 0);

  /* ---------- sound effects ----------
     In each face's own voice: realm instruments on the bright face, glass and pill-bottle clicks on the dark.
     Synthesised by Music.sfx; the "Sound effects" setting gates them independently of the music. */
  window.Sound = {
    tick(p = 1) { Music.sfx(p < 0.7 ? "select" : "tick", p); },
    open() { Music.sfx("open"); },
    // victory: the face's musical stinger when music is on, otherwise a short sfx arpeggio
    solve() { if (save.music) Music.stinger(); else Music.sfx("solve"); },
  };

  /* ---------- screens ---------- */
  const screens = ["title", "story", "atlas", "realm", "play", "codex", "credits"];
  let musicTheme = "cosmos", challenge = false;
  /** Music phase per screen: map (menus/atlas) · city (cabinet chart) · story (narration) · puzzle · challenge (final seals). */
  function musicPhase(name) {
    if (name === "play") return challenge ? "challenge" : "puzzle";
    if (name === "story") return "story";
    return musicTheme === T.neutral ? "map" : "city";
  }
  function show(name) {
    screens.forEach((s) => $("#" + s).classList.toggle("active", s === name));
    Music.setScene(musicTheme, musicPhase(name));
    document.body.dataset.screen = name;
    window.scrollTo(0, 0);
  }
  function setRealmTheme(realm) {
    const r = document.documentElement.style;
    if (realm) { r.setProperty("--realm", realm.color); r.setProperty("--realm2", realm.accent); }
    else { r.removeProperty("--realm"); r.removeProperty("--realm2"); }
    musicTheme = realm ? realm.id : T.neutral;
  }

  /* ---------- title ---------- */
  function renderTitle() {
    setRealmTheme(null);
    const all = bothLevels(), n = shardCount(all);
    $("#btn-continue").hidden = n === 0;
    $("#title-progress").textContent = n ? `${n} of ${all.length} shards recovered (${shardCount(faceLevels("light"))} bright, ${shardCount(faceLevels("dark"))} dark) · ${starCount(all)} ★` : "";
    if (Q) {
      let d = $("#duality-line"); if (!d) { d = el("p", "duality-line"); d.id = "duality-line"; $("#title-progress").after(d); }
      const k = Q.resolvedCount();
      d.textContent = k ? `⚛ ${k} of ${Q.PAIRS.length} quantum pairs resolved` : `⚛ ${Q.PAIRS.length} seals are entangled with their twins on the other face`;
    }
    show("title");
  }

  /* ---------- story cards ---------- */
  function story(pages, { kicker = "", title = "", glyph = "jar", done: after }) {
    let i = 0;
    const box = $("#story-card");
    const draw = () => {
      box.innerHTML = `
        <div class="story-glyph">${glyphSVG(glyph, 72)}</div>
        ${kicker ? `<div class="kicker">${esc(kicker)}</div>` : ""}
        ${title ? `<h2>${esc(title)}</h2>` : ""}
        <p class="story-text">${esc(pages[i])}</p>
        <div class="story-dots">${pages.map((_, k) => `<span class="${k === i ? "on" : ""}"></span>`).join("")}</div>
        <div class="row">
          <button class="btn ghost" id="story-skip">Skip</button>
          <button class="btn primary" id="story-next">${i < pages.length - 1 ? "Continue" : T.last}</button>
        </div>`;
      $("#story-next").onclick = () => { if (i < pages.length - 1) { i++; draw(); } else after(); };
      $("#story-skip").onclick = after;
      $("#story-next").focus();
    };
    draw(); show("story");
  }
  const prologue = () => story(PROLOGUE, { kicker: "Prologue", title: "Pharmakon", glyph: "jar", done: renderAtlas });

  /* ---------- atlas (bright face) / wheel (dark face) ---------- */
  function renderAtlas() {
    setRealmTheme(null);
    const svg = $("#atlas-svg");
    const outer = REALMS.filter((r) => !r.finale);
    const finaleIdx = REALMS.findIndex((r) => r.finale);
    const R = 360, pos = outer.map((_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / outer.length; return [Math.cos(a) * R, Math.sin(a) * R]; });
    let s = "";
    s += `<circle r="470" class="ring faint"/><circle r="440" class="ring"/><circle r="300" class="ring faint"/><circle r="170" class="ring"/>`;
    for (let k = 0; k < 72; k++) {
      const a = (k * Math.PI) / 36, r1 = 440, r2 = k % 6 ? 452 : 466;
      s += `<line class="tickmark" x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}"/>`;
    }
    pos.forEach((p, i) => {
      const q = pos[(i + 1) % pos.length];
      if (i === pos.length - 1) return;
      s += `<path class="route ${realmDone(outer[i]) ? "lit" : ""}" d="M${p[0]} ${p[1]} Q ${(p[0] + q[0]) * 0.62} ${(p[1] + q[1]) * 0.62} ${q[0]} ${q[1]}"/>`;
    });
    pos.forEach((p, i) => { s += `<line class="spoke ${realmDone(outer[i]) ? "lit" : ""}" x1="${p[0] * 0.78}" y1="${p[1] * 0.78}" x2="${p[0] * 0.5}" y2="${p[1] * 0.5}"/>`; });
    // the jar in the centre fills with this face's recovered shards
    const fin = REALMS[finaleIdx], frac = shardCount() / allLevels().length;
    s += `<defs><clipPath id="fillclip"><rect x="-60" y="${70 - 140 * frac}" width="120" height="${140 * frac}"/></clipPath></defs>`;
    s += `<g class="vessel ${realmOpen(finaleIdx) ? "open" : "locked"}" data-realm="${finaleIdx}" tabindex="0" role="button" aria-label="${esc(fin.name)} — ${esc(fin.subtitle)}">
      <circle r="120" class="halo"/>
      <g transform="scale(2.2)" class="glyphg">${GLYPHS.jar}</g>
      <g clip-path="url(#fillclip)"><g transform="scale(2.2)" class="glyphg lit">${GLYPHS.jar.replace(/<path /, '<path class="solid" ')}</g></g>
      <text y="104" class="node-name">${esc(fin.name.toUpperCase())}</text>
      <text y="128" class="node-sub">${realmUnlocked(finaleIdx) ? esc(fin.subtitle) : `${shardCount()}/${allLevels().length} shards`}</text>
    </g>`;
    outer.forEach((r, i) => {
      const [x, y] = pos[i], unlocked = realmUnlocked(i), bridged = !unlocked && realmOpen(i), complete = realmDone(r);
      const got = r.levels.filter((l) => done(l.id)).length;
      const stars = r.levels.reduce((a, l) => a + (save.levels[l.id]?.stars || 0), 0);
      s += `<g class="node ${unlocked || bridged ? "open" : "locked"} ${bridged ? "bridged" : ""} ${complete ? "complete" : ""}" transform="translate(${x} ${y})" data-realm="${i}" style="--c:${r.color}" tabindex="0" role="button" aria-label="${esc(r.name)} — ${esc(r.subtitle)}${unlocked ? "" : " (locked)"}">
        <circle r="66" class="node-bg"/>
        <circle r="66" class="node-ring" stroke-dasharray="${(2 * Math.PI * 66 * got) / r.levels.length} 999"/>
        <g transform="scale(1.25)" class="glyphg">${GLYPHS[r.glyph]}</g>
        <text y="96" class="node-name">${esc(r.name.toUpperCase())}</text>
        <text y="118" class="node-sub">${unlocked ? esc(r.culture) + (stars ? ` · ${stars}★` : "") : bridged ? "⚛ Entangled" : "Sealed"}</text>
      </g>`;
    });
    svg.innerHTML = s;
    svg.querySelectorAll("[data-realm]").forEach((g) => {
      const open = () => { const i = +g.dataset.realm; if (realmOpen(i)) enterRealm(i); else toast(T.sealedPlace); };
      g.addEventListener("click", open);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    $("#atlas-stats").innerHTML = `<b>${shardCount()}</b> / ${allLevels().length} shards on this face &nbsp;·&nbsp; <b>${starCount()}</b> / ${allLevels().length * 3} ★`;
    show("atlas");
  }

  function enterRealm(i) {
    const r = REALMS[i];
    if (!save.seenIntro[r.id]) {
      save.seenIntro[r.id] = true; persist(); setRealmTheme(r);
      story(r.intro, { kicker: T.introKicker(r, i), title: `${r.name}: ${r.subtitle}`, glyph: r.glyph, done: () => renderRealm(i) });
    } else renderRealm(i);
  }

  /* ---------- cabinet (campaign) screen ---------- */
  let curRealm = 0;
  function renderRealm(i) {
    curRealm = i; const r = REALMS[i]; setRealmTheme(r);
    $(".realm-bg").style.backgroundImage = `url("${imgSrc(r.levels[0].img)}")`;
    $("#realm-head").innerHTML = `
      <div class="realm-glyph">${glyphSVG(r.glyph, 76)}</div>
      <div><div class="kicker">${esc(r.culture)}</div><h2>${esc(r.name)}</h2><div class="subtitle">${esc(r.subtitle)}</div></div>`;
    // the tale unfolds one line per broken seal; unbroken seals stay masked
    $("#realm-lore").innerHTML = `
      <p class="epigraph">${esc(r.epigraph)}</p>
      <p class="twin-line">${pole === "light" ? "☾" : "☀"} Other face: <b>${esc(r.twinName)}</b></p>
      ${trackLine(r.id)}
      <div class="tale"><div class="tale-h">The tale, as recovered</div>
        ${r.levels.map((l) => save.levels[l.id] ? `<p class="tale-line">${esc(l.myth)}</p>` : `<p class="tale-line masked" aria-label="Not yet recovered">· · · sealed · · ·</p>`).join("")}
      </div>`;
    const n = r.levels.length, vertical = window.innerWidth < 700;
    const W = vertical ? 600 : 1000, H = vertical ? 260 * n + 40 : 560;
    const pts = r.levels.map((_, k) => vertical ? [k % 2 ? 400 : 200, 130 + k * 260] : [120 + (k * (W - 240)) / Math.max(1, n - 1), k % 2 ? 380 : 190]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < n; k++) {
      const [a, b] = pts[k - 1], [c, e] = pts[k];
      d += vertical ? ` C ${a} ${(b + e) / 2}, ${c} ${(b + e) / 2}, ${c} ${e}` : ` C ${(a + c) / 2} ${b}, ${(a + c) / 2} ${e}, ${c} ${e}`;
    }
    let s = `<path d="${d}" class="voyage"/>`;
    r.levels.forEach((l, k) => {
      const [x, y] = pts[k], un = levelUnlocked(i, k), st = save.levels[l.id]?.stars || 0;
      const t = PUZZLE_TYPES[l.type], qp = !!(Q && Q.pairOf(l.id)), co = un && !inOrder(i, k);
      s += `<g class="way ${un ? "open" : "locked"} ${st ? "complete" : ""} ${qp ? "entangled" : ""} ${co ? "crossopen" : ""}" transform="translate(${x} ${y})" data-k="${k}" tabindex="0" role="button" aria-label="${esc(l.title)}${qp ? " (quantum pair)" : ""}${un ? "" : " (locked)"}">
        ${qp ? '<circle r="74" class="qorbit"/>' : ""}
        <circle r="62" class="way-bg"/>
        <clipPath id="wc${k}"><circle r="54"/></clipPath>
        ${st ? `<image href="${imgSrc(l.img)}" x="-54" y="-54" width="108" height="108" clip-path="url(#wc${k})" preserveAspectRatio="xMidYMid slice"/>` : `<text class="way-glyph" y="14">${t.glyph}</text>`}
        <circle r="62" class="way-ring"/>
        <text class="way-num" y="-74">${NUM[k]}${qp ? " ⚛" : ""}</text>
        <text class="way-title" y="98">${esc(l.title)}</text>
        <text class="way-stars" y="124">${un ? "★".repeat(st) + "☆".repeat(3 - st) : "Sealed"}</text>
      </g>`;
    });
    const svg = $("#voyage-svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s;
    svg.querySelectorAll(".way").forEach((g) => {
      const go = () => { const k = +g.dataset.k; if (levelUnlocked(i, k)) brief(i, k); else toast("Break the previous seal first."); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    show("realm");
  }

  /* the Creative Commons track behind each dark cabinet, credited where it plays */
  function trackLine(id) {
    const m = (window.MUSIC_CREDITS || []).find((x) => x.id === id); if (!m) return "";
    return `<p class="track-line">♪ <b>${esc(m.track)}</b> · ${esc(m.author)} · <a href="${esc(m.source)}" target="_blank" rel="noopener">${esc(m.license)}</a> · broken live</p>`;
  }

  /* ---------- modal helpers ---------- */
  function modal(html, cls = "") {
    const m = $("#modal"); m.className = "modal open " + cls;
    $("#modal-card").innerHTML = html; $("#modal-card").scrollTop = 0;
    return m;
  }
  const closeModal = () => { $("#modal").className = "modal"; };
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600);
  }
  function creditLine(id) {
    const c = (window.CREDITS || {})[id]; if (!c) return "";
    return `<div class="credit"><span>${esc(c.title)}</span><span>${esc(c.author)} · <b>${esc(c.license)}</b> · <a href="${esc(c.source)}" target="_blank" rel="noopener">source</a></span></div>`;
  }

  /* ---------- briefing ---------- */
  let briefed = null;
  function brief(ri, li) {
    briefed = { ri, li };
    const r = REALMS[ri], l = r.levels[li], t = PUZZLE_TYPES[l.type], best = save.levels[l.id];
    modal(`
      <div class="brief-img" style="background-image:url('${imgSrc(l.img)}')"><div class="seal">${t.glyph}</div></div>
      <div class="kicker">${esc(r.name)} · Seal ${li + 1} of ${r.levels.length}</div>
      <h2>${esc(l.title)}</h2>
      <blockquote class="flavor"><p>${esc(l.flavor.text)}</p><cite>${esc(l.flavor.by)}</cite></blockquote>
      <div class="howto"><div class="howto-h"><span class="tg">${t.glyph}</span> ${esc(t.name)}</div><p>${esc(t.how)}</p></div>
      ${qBrief(l)}
      ${best ? `<p class="best">Best: ${"★".repeat(best.stars)} · ${best.moves} moves · ${fmtTime(best.time)}</p>` : ""}
      <div class="row"><button class="btn ghost" data-act="close">Back</button><button class="btn primary" data-act="play">Break the seal</button></div>`);
    $("#modal-card [data-act=close]").onclick = closeModal;
    $("#modal-card [data-act=play]").onclick = () => { closeModal(); play(ri, li); };
    $("#modal-card [data-act=play]").focus();
  }

  /* ---------- quantum pairs ---------- */
  const otherFace = () => (pole === "light" ? "the dark face" : "the bright face");
  function qBrief(l) {
    const p = Q && Q.pairOf(l.id); if (!p) return "";
    const state = Q.twinBroken(l.id) ? `Its twin is already broken on ${otherFace()}, and that is what unsealed this one.`
      : Q.inherits(l.id) ? `Its twin has been measured on ${otherFace()}. This seal will collapse into the very same scramble.`
      : `Whichever twin you measure first fixes the scramble for both.`;
    return `<div class="qnote"><div class="qh">⚛ Quantum pair</div><p>Entangled with <b>${esc(p.twin.title)}</b> on ${otherFace()} of the jar. While you play, you can observe the twin's picture on the same board.</p><p class="muted">${state}</p></div>`;
  }
  function qWin(l) {
    const p = Q && Q.pairOf(l.id); if (!p) return "";
    const tb = Q.twinBroken(l.id);
    return `<div class="qnote"><div class="qh">⚛ Quantum pair · ${tb ? "resolved" : "collapsed"}</div>
      <div class="diptych"><figure><img src="${imgSrc(l.img)}" alt="${esc(l.title)}"></figure><span class="qbond" aria-hidden="true">⚛</span>
        ${tb ? `<figure><img src="${imgSrc(p.twin.img)}" alt="${esc(p.twin.title)}"></figure>` : `<figure class="unobserved">${esc(p.twin.title)}<br>· unobserved ·</figure>`}</div>
      <p class="bond">${esc(p.pair.bond)}</p>
      <p class="muted">${tb ? `Both twins are broken. ${Q.resolvedCount()} of ${Q.PAIRS.length} pairs resolved.`
        : `Its twin, <b>${esc(p.twin.title)}</b>, is now unsealed on ${otherFace()}${Q.twinWillInherit(l.id) ? ", waiting in the scramble you just solved" : ""}.`}</p></div>`;
  }
  let observed = false;
  function observe() {
    if (!game || !cur || !Q) return;
    const l = REALMS[cur.ri].levels[cur.li], p = Q.pairOf(l.id); if (!p) return;
    observed = !observed;
    const src = imgSrc(observed ? p.twin.img : l.img);
    game.setImage(src); $("#ref-img").src = src; $("#peek-img").src = src;
    $("#btn-observe").setAttribute("aria-pressed", String(observed));
    const w = $("#board-wrap"); w.classList.toggle("observed", observed);
    w.classList.remove("decohere"); void w.offsetWidth; w.classList.add("decohere");
    Sound.tick(0.5);
  }

  /* ---------- turning the jar ---------- */
  /** Where the player stands, as a place that exists on both faces (cabinet and seal index). */
  function whereAmI() {
    const s = document.body.dataset.screen, m = $("#modal");
    if (m.classList.contains("open")) {
      if (m.classList.contains("win") && cur) return { s: "brief", ri: cur.ri, li: cur.li };
      if (briefed) return { s: "brief", ri: briefed.ri, li: briefed.li };
    }
    if (s === "play" && cur) return { s: "brief", ri: cur.ri, li: cur.li };
    if (s === "realm") return { s: "realm", ri: curRealm };
    if (s === "atlas" || s === "story") return { s: "atlas" };
    if (s === "codex" || s === "credits") return { s };
    return { s: "title" };
  }
  /** Land on the same place, on the face now showing; fall back to the map when that place is still sealed here. */
  function land(a) {
    if (a.s === "codex") return renderCodex();
    if (a.s === "credits") return showCredits(false);
    if (a.s === "atlas") return renderAtlas();
    if ((a.s === "realm" || a.s === "brief") && REALMS[a.ri]) {
      if (!realmOpen(a.ri)) { renderAtlas(); return toast(`Its other face is still sealed. Finish the previous ${T.place} here first.`); }
      renderRealm(a.ri);
      if (a.s === "brief" && REALMS[a.ri].levels[a.li]) {
        if (levelUnlocked(a.ri, a.li)) brief(a.ri, a.li); else toast("Its other face is still sealed. Break the previous seal first.");
      }
      return;
    }
    renderTitle();
  }
  /** Turn the jar to its other face, keeping your place (or going to `to`). */
  function turn(to) {
    const where = to || whereAmI(), next = pole === "light" ? "dark" : "light";
    const swap = () => {
      closeModal(); if (game) { game.destroy(); game = null; } clearInterval(timer);
      setPole(next); land(where);
    };
    if (Q) Q.veil(next, swap); else swap();
  }

  /* ---------- play ---------- */
  let game = null, timer = null, secs = 0, cur = null;
  function play(ri, li) {
    const r = REALMS[ri], l = r.levels[li], t = PUZZLE_TYPES[l.type];
    cur = { ri, li }; setRealmTheme(r);
    // the last seal of each cabinet (and every finale seal) is a "trial", with its own challenge music
    challenge = !!r.finale || li === r.levels.length - 1;
    if (game) game.destroy();
    $("#play-title").innerHTML = `<span class="kicker">${esc(r.name)} · ${NUM[li]}${challenge ? " · Trial" : ""}${Q && Q.pairOf(l.id) ? " · ⚛ Entangled" : ""}</span><span>${esc(l.title)}</span>`;
    $("#play-type").innerHTML = `<span class="tg">${t.glyph}</span> ${esc(t.name)}`;
    $("#play-how").textContent = t.how;
    $("#play-keys").textContent = "⌨ " + Puzzles.keyHelp(l.type);
    $("#ref-img").src = imgSrc(l.img);
    $("#peek-img").src = imgSrc(l.img);
    $("#moves").textContent = "0";
    secs = 0; $("#time").textContent = "0:00";
    clearInterval(timer); timer = setInterval(() => { if (!document.hidden && game && !game.solved) { secs++; $("#time").textContent = fmtTime(secs); } }, 1000);
    const host = $("#board-host"); host.className = "board-host"; host.innerHTML = "";
    const dirBtn = $("#btn-dir");
    dirBtn.hidden = !Puzzles.hasDirection(l.type); dirBtn.classList.remove("ccw"); dirBtn.setAttribute("aria-pressed", "false");
    // an entangled seal is measured: its scramble is seeded, and shared with its twin on the other face
    const seed = Q && Q.pairOf(l.id) ? Q.measure(l.id) : null;
    const make = () => Puzzles.create(l.type, host, imgSrc(l.img), l.params, {
      onMove: (m) => { $("#moves").textContent = m; },
      onSolve: (m) => win(ri, li, m),
    });
    game = seed == null ? make() : Q.seeded(seed, make);
    observed = false; $("#btn-observe").hidden = seed == null; $("#btn-observe").setAttribute("aria-pressed", "false");
    $("#board-wrap").classList.remove("observed", "decohere");
    $("#par").textContent = Puzzles.par(game); // computed from this scramble's actual minimum solution
    show("play");
    Sound.open();
  }
  function stars(par, moves) { return moves <= par ? 3 : moves <= par * 2 ? 2 : 1; }
  function win(ri, li, moves) {
    clearInterval(timer);
    const r = REALMS[ri], l = r.levels[li], par = Puzzles.par(game), st = stars(par, moves);
    const prev = save.levels[l.id];
    save.levels[l.id] = { stars: Math.max(st, prev?.stars || 0), moves: Math.min(moves, prev?.moves ?? Infinity), time: Math.min(secs, prev?.time ?? Infinity) };
    persist(); Sound.solve();
    const last = li === r.levels.length - 1, qp = Q && Q.pairOf(l.id);
    modal(`
      <div class="win-img"><img src="${imgSrc(l.img)}" alt="${esc(l.title)}"></div>
      <div class="kicker">Seal broken · Shard recovered</div>
      <h2>${esc(l.title)}</h2>
      <div class="stars big">${"★".repeat(st)}<span class="dim">${"★".repeat(3 - st)}</span></div>
      <p class="stats">${moves} moves (par ${par}) · ${fmtTime(secs)}</p>
      <div class="recovered"><div class="tale-h">${prev ? "From the shard" : "Recovered from the shard"}</div><p class="lore">${esc(l.myth)}</p></div>
      <details class="about"><summary>About this image</summary><p class="chronicle">${esc(l.chronicle)}</p>${creditLine(l.img)}</details>
      ${qWin(l)}
      <div class="row">
        <button class="btn ghost" data-act="replay">Replay</button>
        <button class="btn primary" data-act="next">${last ? (r.finale ? T.finish : T.complete) : "Next seal"}</button>
      </div>
      ${qp ? `<div class="row"><button class="btn ghost turn-btn" data-act="turn">${pole === "light" ? "☾" : "☀"} Turn to its twin</button></div>` : ""}`, "win");
    const turnBtn = $("#modal-card [data-act=turn]");
    if (turnBtn) turnBtn.onclick = () => turn({ s: "brief", ri, li });
    $("#modal-card [data-act=replay]").onclick = () => { closeModal(); play(ri, li); };
    $("#modal-card [data-act=next]").onclick = () => {
      closeModal(); if (game) { game.destroy(); game = null; }
      if (!last) return brief(ri, li + 1);
      if (r.finale) return story(POLES[pole].EPILOGUE, { kicker: `Epilogue · ${FACES[pole].name}`, title: T.epilogue, glyph: "jar", done: afterFace });
      return story([r.outro], { kicker: `${r.name} restored`, title: r.subtitle, glyph: r.glyph, done: renderAtlas });
    };
  }
  /** After a face's epilogue: if both faces are whole, the jar's own ending; otherwise the other face is waiting. */
  function afterFace() {
    if (faceDone("light") && faceDone("dark")) return story(WHOLE, { kicker: "Both faces whole", title: "The Jar, Whole", glyph: "jar", done: () => showCredits(true) });
    showCredits(true);
    toast(`${pole === "light" ? "The dark face" : "The bright face"} of the jar is still broken. Turn it when you are ready.`);
  }

  /* ---------- codex ---------- */
  function renderCodex() {
    setRealmTheme(null);
    $("#codex-list").innerHTML = Object.entries(PUZZLE_TYPES).map(([k, t]) => `
      <div class="codex-item"><div class="cg">${t.glyph}</div><div><h3>${esc(t.name)}</h3><p>${esc(t.how)}</p></div></div>`).join("");
    $("#opt-sound").checked = save.sound;
    $("#opt-music").checked = save.music;
    $("#opt-music-vol").value = Math.round(save.musicVol * 100);
    $("#opt-unlock").checked = save.unlockAll;
    show("codex");
  }

  /* ---------- credits: both faces ---------- */
  function showCredits(fromEnd) {
    setRealmTheme(null);
    const C = window.CREDITS || {};
    const face = (p) => `<h2 class="credits-h">${esc(FACES[p].name)}</h2>` + POLES[p].REALMS.map((r) => `
      <h3 style="--c:${r.color}">${esc(r.name)} · <span>${esc(r.culture)}</span></h3>
      ${r.levels.map((l) => { const c = C[l.img] || {}; return `
        <div class="cred-item"><img src="${imgSrc(l.img)}" alt="" loading="lazy"><div>
          <b>${esc(l.title)}</b><br><span>${esc(c.title || "")}</span><br>
          <span class="muted">${esc(c.author || "")}${c.date ? " · " + esc(c.date) : ""}</span><br>
          <span class="lic">${esc(c.license || "")}</span> · <a href="${esc(c.source || "#")}" target="_blank" rel="noopener">Wikimedia Commons</a>
        </div></div>`; }).join("")}`).join("");
    $("#credits-list").innerHTML = face(pole) + face(pole === "light" ? "dark" : "light");
    const names = Object.fromEntries(POLES.dark.REALMS.map((r) => [r.id, r])); names.apothecary = { name: "The Apothecary's Wheel", culture: "Menus & map", color: "#d9b45a" };
    $("#music-list").innerHTML = (window.MUSIC_CREDITS || []).map((m) => { const r = names[m.id] || {}; return `
        <div class="cred-item"><div class="disc" style="--c:${r.color || "#d9b45a"}">♪</div><div>
          <b>${esc(m.track)}</b> · <span class="muted">${esc(r.name || m.id)}${r.culture ? " · " + esc(r.culture) : ""}</span><br>
          <span>${esc(m.author)}</span><br>
          <span class="lic">${esc(m.license)}</span> · <a href="${esc(m.source)}" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="${esc(m.licenseUrl || "#")}" target="_blank" rel="noopener">licence</a>
        </div></div>`; }).join("");
    $("#credits-end").hidden = !fromEnd;
    show("credits");
  }

  /* ---------- starfield (warm stars on the bright face, pale green on the dark) ---------- */
  function starfield() {
    const c = $("#sky"), g = c.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars = [], shown = null;
    const fit = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      c.width = innerWidth * d; c.height = innerHeight * d;
      stars = Array.from({ length: Math.floor((innerWidth * innerHeight) / 2600) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 1.3 * d + 0.2, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.6 }));
      draw(0);
    };
    const draw = (t) => {
      g.clearRect(0, 0, c.width, c.height); shown = T.star;
      for (const s of stars) {
        g.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.p + t * 0.001 * s.s));
        g.fillStyle = T.star; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.28); g.fill();
      }
    };
    const loop = (t) => { draw(t); requestAnimationFrame(loop); };
    addEventListener("resize", fit); fit();
    if (!reduce) requestAnimationFrame(loop);
    else setInterval(() => { if (shown !== T.star) draw(0); }, 300); // static sky: redraw only when the face turns
  }

  /* ---------- wiring ---------- */
  function init() {
    const asked = /[?&]pole=(light|dark)\b/.exec(location.search); // links into a face (the old /pharmakon/ address uses this)
    setPole(asked ? asked[1] : save.pole);
    if (asked) { try { history.replaceState(null, "", location.pathname + location.search.replace(/([?&])pole=(light|dark)&?/, "$1").replace(/[?&]$/, "") + location.hash); } catch (e) { /* file:// may refuse */ } }
    starfield();
    $("#kyb-polarity").textContent = `“${KYBALION.polarity}”`;
    $("#kyb-rhythm").textContent = `“${KYBALION.rhythm}”`;
    document.querySelectorAll(".kyb-src").forEach((e) => (e.textContent = KYBALION.source));
    $("#btn-begin").onclick = () => {
      if (!save.seenPrologue) { save.seenPrologue = true; persist(); prologue(); }
      else renderAtlas();
    };
    $("#btn-continue").onclick = renderAtlas;
    $("#btn-prologue").onclick = prologue;
    $("#btn-codex").onclick = renderCodex;
    $("#btn-credits").onclick = () => showCredits(false);
    document.querySelectorAll("[data-home]").forEach((b) => (b.onclick = renderTitle));
    $("#btn-atlas-from-realm").onclick = renderAtlas;
    $("#btn-leave").onclick = () => { if (game) { game.destroy(); game = null; } clearInterval(timer); renderRealm(cur.ri); };
    $("#btn-reset").onclick = () => play(cur.ri, cur.li);
    $("#btn-observe").onclick = observe;
    $("#btn-help").onclick = () => toast(PUZZLE_TYPES[REALMS[cur.ri].levels[cur.li].type].how);
    $("#btn-dir").onclick = () => {
      if (!game) return; game.dirCCW = !game.dirCCW;
      $("#btn-dir").classList.toggle("ccw", game.dirCCW); $("#btn-dir").setAttribute("aria-pressed", String(game.dirCCW));
    };
    const peek = $("#btn-peek"), peekOn = (e) => { e.preventDefault(); $("#board-wrap").classList.add("peeking"); }, peekOff = () => $("#board-wrap").classList.remove("peeking");
    peek.addEventListener("pointerdown", peekOn); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => peek.addEventListener(ev, peekOff));
    peek.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") peekOn(e); });
    peek.addEventListener("keyup", peekOff);
    $("#ref-toggle").onclick = () => $("#play").classList.toggle("noref");
    $("#opt-sound").onchange = (e) => { save.sound = e.target.checked; persist(); Music.setSfxEnabled(save.sound); };
    Music.setSfxEnabled(save.sound);
    const setMusic = (on) => { save.music = on; persist(); Music.setEnabled(on); $("#music-toggle").classList.toggle("off", !on); $("#music-toggle").setAttribute("aria-pressed", String(on)); $("#opt-music").checked = on; };
    $("#opt-music").onchange = (e) => setMusic(e.target.checked);
    $("#music-toggle").onclick = () => setMusic(!save.music);
    $("#opt-music-vol").oninput = (e) => { save.musicVol = e.target.value / 100; Music.setVolume(save.musicVol); persist(); };
    Music.setVolume(save.musicVol); Music.setEnabled(save.music);
    $("#music-toggle").classList.toggle("off", !save.music); $("#music-toggle").setAttribute("aria-pressed", String(save.music));
    // browsers only allow audio after a user gesture
    const unlock = () => { Music.unlock(); removeEventListener("pointerdown", unlock); removeEventListener("keydown", unlock); };
    addEventListener("pointerdown", unlock); addEventListener("keydown", unlock);
    $("#opt-unlock").onchange = (e) => { save.unlockAll = e.target.checked; persist(); };
    $("#opt-reset").onclick = () => {
      if (confirm("Erase all progress on both faces and seal the jar again?")) {
        save = Object.assign(fresh(), { sound: save.sound, music: save.music, musicVol: save.musicVol, pole });
        try { localStorage.removeItem("duality-v1"); } catch (e) { /* ignore */ }
        persist(); renderTitle();
      }
    };
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" && !$("#modal").classList.contains("win")) closeModal(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#modal").classList.contains("open") && !$("#modal").classList.contains("win")) closeModal(); });
    let wasVertical = innerWidth < 700;
    addEventListener("resize", () => { const v = innerWidth < 700; if (v !== wasVertical) { wasVertical = v; if (document.body.dataset.screen === "realm") renderRealm(curRealm); } });
    if (Q) { Q.useSave(() => save); Q.onTurn(() => turn()); }
    renderTitle();
    // debug hook for automated tests, only exposed with ?debug in the URL
    if (/[?&]debug\b/.test(location.search)) {
      window.__vos = { play, renderAtlas, renderRealm, renderTitle, brief, turn, land, setPole, get pole() { return pole; }, get game() { return game; }, save: () => save };
    }
  }
  document.addEventListener("DOMContentLoaded", init);
})();
