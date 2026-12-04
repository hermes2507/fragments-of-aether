/* Duality — the light and dark faces of one jar.
   The Fragments of Aether (light) and Pharmakon (dark) are mirror games: seal for seal they share the same
   puzzle type and parameters. This file, shared VERBATIM by both games (js/duality.js and pharmakon/js/duality.js;
   the test suite checks that they match), adds:

   · the eclipse toggle — the light/dark switch does not recolour the page; it crosses into the twin world,
     keeping your place (title, atlas, realm chart or seal), with an eclipse (into the dark) or a dawn (into the light);
   · quantum pairs — seven seals are entangled with their twin. Whichever twin you measure (play) first fixes the
     scramble, and the other inherits it. You can observe the twin's picture on the same board. Breaking one twin
     unseals the other across worlds, even if its realm is still locked.

   Both games are served from one origin on GitHub Pages, so each can read the other's save (localStorage). */
(function () {
  "use strict";
  const root = document.documentElement;
  const WORLD = root.dataset.world === "dark" ? "dark" : "light";
  const OTHER = WORLD === "light" ? "dark" : "light";

  /* Paths are explicit (index.html) so crossing also works when the game is opened from file://. */
  const WORLDS = {
    light: { name: "The Fragments of Aether", short: "Aether", key: "vessel-of-skies-v1", fromLight: "", fromDark: "../", realm: "realm" },
    dark: { name: "Pharmakon", short: "Pharmakon", key: "pharmakon-v1", fromLight: "pharmakon/", fromDark: "", realm: "cabinet" },
  };
  const here = WORLDS[WORLD], there = WORLDS[OTHER];
  const twinDir = WORLD === "light" ? there.fromLight : there.fromDark;
  const twinPage = twinDir + "index.html";
  const twinImg = (img) => `${twinDir}assets/img/${img}.jpg`;

  /* ---------- the seven quantum pairs (same index → same puzzle type and params) ---------- */
  const PAIRS = [
    { light: { id: "kemet-3", title: "The Weighing of the Heart", img: "kemet-judgement" },
      dark: { id: "vine-3", title: "Nevermore", img: "vine-poe" },
      bond: "One scale weighs a heart against a feather. One bird gives the same answer to every question. Both are about what is left afterwards." },
    { light: { id: "norse-3", title: "The Eight-Legged Steed", img: "norse-odin" },
      dark: { id: "poppy-3", title: "Confessions", img: "poppy-dequincey" },
      bond: "A horse that carries a god between the worlds. A man who rode the poppy there, and spent forty years writing down the way back." },
    { light: { id: "maya-4", title: "The Black Road", img: "maya-galaxy" },
      dark: { id: "coca-4", title: "The Other Man in the Room", img: "coca-hyde" },
      bond: "At the crossroads of Xibalba the black road speaks and asks to be taken. In a London laboratory a man takes it, and comes back as someone else." },
    { light: { id: "deva-2", title: "The Ocean of Milk", img: "deva-milkyway" },
      dark: { id: "smoke-2", title: "The Club of the Hashish-Eaters", img: "smoke-gautier" },
      bond: "The churning gave the gods their nectar, and before it a poison that could end the world. Every remedy is churned from the same sea." },
    { light: { id: "tian-1", title: "The Lady of the Moon", img: "tian-change" },
      dark: { id: "visions-1", title: "The Powers of Air", img: "visions-gillray" },
      bond: "She swallowed the elixir and rose to the moon, alone for ever. They breathed the lecturer's air and rose, laughing, for about a minute." },
    { light: { id: "moana-4", title: "The Fire of Pele", img: "moana-bigisland" },
      dark: { id: "elixir-4", title: "The Blood Countess", img: "elixir-bathory" },
      bond: "Pele's fire unmakes the land so that it can be made new. The countess wanted the newness without the unmaking." },
    { light: { id: "elpis-3", title: "What Remained", img: "elpis-earthrise" },
      dark: { id: "jar-3", title: "What Remained", img: "jar-pandora" },
      bond: "The same title on both sides of the jar: the Earth rising over a dead horizon, and the hand that lifted the lid. What remained was the same." },
  ];
  const byId = {};
  PAIRS.forEach((p, i) => { byId[p[WORLD].id] = { i, pair: p, me: p[WORLD], twin: p[OTHER] }; });

  /* ---------- storage (every access guarded) ---------- */
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };
  const solvedIn = (world, id) => !!((read(WORLDS[world].key).levels || {})[id]);
  const QKEY = "duality-v1"; // { seeds: { [pairIndex]: { seed, light: bool, dark: bool } } }

  /* ---------- seeded randomness: an entangled scramble is the same in both worlds ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seeded(seed, fn) {
    const orig = Math.random; Math.random = mulberry32(seed);
    try { return fn(); } finally { Math.random = orig; }
  }

  /* ---------- the eclipse: crossing between worlds ---------- */
  let provider = () => ({ s: "title" });
  const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function origin() {
    const b = document.getElementById("world-toggle");
    if (!b) return [innerWidth - 38, innerHeight - 94];
    const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];
  }
  function veil(into, [x, y], opening) {
    const v = document.createElement("div");
    v.className = "duality-veil into-" + into + (reduce() ? " still" : "");
    v.style.setProperty("--x", x + "px"); v.style.setProperty("--y", y + "px");
    v.setAttribute("aria-hidden", "true");
    if (opening) v.classList.add("full");
    document.body.appendChild(v);
    return v;
  }
  const enc = (c) => [c.s, c.ri ?? "", c.li ?? ""].join(".");
  function cross(ctx) {
    ctx = ctx || provider() || { s: "title" };
    const url = `${twinPage}${location.search}#mirror=${enc(ctx)}`;
    const v = veil(OTHER, origin(), false);
    document.body.classList.add("crossing");
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add("full")));
    setTimeout(() => { location.href = url; }, reduce() ? 120 : 720);
  }
  /** Where the traveller arrived from the twin world: { s, ri, li } or null. Clears the hash. */
  let arrived = null;
  (function parseArrival() {
    const m = /#mirror=([a-z]+)\.?(\d*)\.?(\d*)/.exec(location.hash);
    if (!m) return;
    arrived = { s: m[1], ri: m[2] === "" ? null : +m[2], li: m[3] === "" ? null : +m[3] };
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* file:// may refuse */ }
  })();

  /* ---------- the toggle ---------- */
  const SUN = '<circle cx="12" cy="12" r="5.2"/><g class="rays">' + Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${(12 + Math.cos(a) * 8).toFixed(1)}" y1="${(12 + Math.sin(a) * 8).toFixed(1)}" x2="${(12 + Math.cos(a) * 10.6).toFixed(1)}" y2="${(12 + Math.sin(a) * 10.6).toFixed(1)}"/>`; }).join("") + "</g>";
  const toggleHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><g class="sun">${SUN}</g><circle class="moon" cx="12" cy="12" r="5.6"/></svg>`;
  const label = WORLD === "light" ? `Cross into the dark: ${there.name}` : `Return to the light: ${there.name}`;
  function buildToggle() {
    const b = document.createElement("button");
    b.id = "world-toggle"; b.className = "world-toggle"; b.type = "button";
    b.title = label; b.setAttribute("aria-label", label);
    b.innerHTML = toggleHTML;
    b.addEventListener("click", () => cross());
    document.body.appendChild(b);
    // the OS colour scheme is a hint: if it prefers the other world, the toggle breathes
    const mq = window.matchMedia && matchMedia("(prefers-color-scheme: dark)");
    const hint = () => b.classList.toggle("beckons", !!mq && (mq.matches ? "dark" : "light") === OTHER);
    hint(); if (mq && mq.addEventListener) mq.addEventListener("change", hint);
    // and a labelled way across on the title menu
    const menu = document.querySelector("#title .menu");
    if (menu) {
      const t = document.createElement("button");
      t.className = "btn ghost cross-btn"; t.id = "btn-cross"; t.type = "button";
      t.innerHTML = WORLD === "light" ? `☾ Cross into ${there.short}` : `☀ Return to ${there.short}`;
      t.addEventListener("click", () => cross({ s: "title" }));
      menu.appendChild(t);
    }
  }

  document.body.dataset.world = WORLD;
  // arriving: the veil we left through still covers the screen, then draws back into the toggle
  if (arrived) {
    const v = veil(WORLD, [innerWidth - 38, innerHeight - 94], true);
    setTimeout(() => { v.classList.remove("full"); setTimeout(() => v.remove(), 900); }, reduce() ? 30 : 160);
  }
  document.addEventListener("DOMContentLoaded", buildToggle);

  /* ---------- public API ---------- */
  window.Duality = {
    world: WORLD, other: OTHER, here, there, PAIRS,
    /** The app tells Duality where the player is, so the toggle lands them in the same place in the twin world. */
    provide(fn) { provider = fn; },
    cross, arrival: () => arrived, twinImg,
    pairOf: (id) => byId[id] || null,
    /** The twin of this entangled seal has been broken in the other world. */
    twinBroken: (id) => !!byId[id] && solvedIn(OTHER, byId[id].twin.id),
    /** An entangled seal is open (across worlds) once its twin is broken. */
    crossOpen: (id) => !!byId[id] && solvedIn(OTHER, byId[id].twin.id),
    /** Both twins broken. */
    resolved: (i) => solvedIn("light", PAIRS[i].light.id) && solvedIn("dark", PAIRS[i].dark.id),
    resolvedCount() { return PAIRS.filter((_, i) => this.resolved(i)).length; },
    /** The twin was measured and this side was not: the next measurement here inherits the twin's scramble. */
    inherits(id) {
      const p = byId[id]; if (!p) return false;
      const r = (read(QKEY).seeds || {})[p.i];
      return !!r && r[OTHER] && !r[WORLD];
    },
    /** This side was measured and the twin was not: the twin will inherit this scramble. */
    twinWillInherit(id) {
      const p = byId[id]; if (!p) return false;
      const r = (read(QKEY).seeds || {})[p.i];
      return !!r && r[WORLD] && !r[OTHER];
    },
    /** Measure an entangled seal: returns the scramble seed shared with its twin (or a fresh one). */
    measure(id) {
      const p = byId[id]; if (!p) return null;
      const q = read(QKEY); q.seeds = q.seeds || {};
      let r = q.seeds[p.i];
      if (!r || r[WORLD]) r = { seed: (Math.random() * 4294967296) >>> 0, light: false, dark: false };
      r[WORLD] = true; q.seeds[p.i] = r; write(QKEY, q);
      return r.seed;
    },
    seeded,
  };
})();
