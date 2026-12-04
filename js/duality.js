/* Pharmakon — duality: turning the jar, and the quantum pairs.

   · The toggle (sun and moon) does not recolour the page. It turns the jar to its other face, in place:
     the same cabinet, the same seal, the other pole. Turning into the dark is an eclipse; back into the light, a dawn.
   · Seven seals are quantum pairs, entangled with the seal at the same place on the other face (same puzzle type
     and params). Whichever twin you measure (play) first fixes the scramble, and the other inherits it. You can
     observe the twin's picture on the same board. Breaking one twin unseals the other, even past locked cabinets.

   The app owns the save and the screens; it tells Duality how to read the save (useSave) and what to do when the
   toggle is pressed (onTurn). Duality owns the pair table, the shared seeds, the toggle and the veil. */
(function () {
  "use strict";
  const POLE_NAMES = ["light", "dark"];
  const other = (p) => (p === "light" ? "dark" : "light");

  /* ---------- the seven quantum pairs (same index on both faces → same puzzle type and params) ---------- */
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
      bond: "The same title on both faces of the jar: the Earth rising over a dead horizon, and the hand that lifted the lid. What remained was the same." },
  ];
  const byId = {};
  PAIRS.forEach((pair, i) => POLE_NAMES.forEach((pole) => {
    byId[pair[pole].id] = { i, pair, pole, me: pair[pole], twin: pair[other(pole)], twinPole: other(pole) };
  }));

  /* ---------- storage ---------- */
  let getSave = () => ({ levels: {} });
  const solved = (id) => !!(getSave().levels || {})[id];
  const QKEY = "duality-v1"; // { seeds: { [pairIndex]: { seed, light: bool, dark: bool } } }
  const readQ = () => { try { return JSON.parse(localStorage.getItem(QKEY) || "null") || {}; } catch (e) { return {}; } };
  const writeQ = (v) => { try { localStorage.setItem(QKEY, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };
  const seedRec = (id) => { const p = byId[id]; return p ? (readQ().seeds || {})[p.i] : null; };

  /* ---------- seeded randomness: an entangled scramble is the same on both faces ---------- */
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

  /* ---------- the veil: an eclipse into the dark, a dawn into the light ---------- */
  const reduce = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  let turning = false;
  /** Cover the screen from the toggle in the colours of `into`, run `swap` while covered, then draw the veil back. */
  function veil(into, swap) {
    if (turning) return; turning = true;
    const b = document.getElementById("pole-toggle"), r = b ? b.getBoundingClientRect() : null;
    const v = document.createElement("div");
    v.className = "duality-veil into-" + into + (reduce() ? " still" : "");
    v.style.setProperty("--x", (r ? r.left + r.width / 2 : innerWidth - 38) + "px");
    v.style.setProperty("--y", (r ? r.top + r.height / 2 : innerHeight - 92) + "px");
    v.setAttribute("aria-hidden", "true");
    document.body.appendChild(v);
    const cover = reduce() ? 160 : 720, settle = reduce() ? 60 : 180;
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add("full")));
    setTimeout(() => {
      try { swap(); } finally {
        // the jar can be turned again as soon as the veil starts to draw back
        setTimeout(() => { v.classList.remove("full"); turning = false; setTimeout(() => v.remove(), cover + 80); }, settle);
      }
    }, cover);
  }

  /* ---------- the toggle ---------- */
  const RAYS = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="${(12 + Math.cos(a) * 8).toFixed(1)}" y1="${(12 + Math.sin(a) * 8).toFixed(1)}" x2="${(12 + Math.cos(a) * 10.6).toFixed(1)}" y2="${(12 + Math.sin(a) * 10.6).toFixed(1)}"/>`; }).join("");
  const TOGGLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="5.2"/><g class="rays">${RAYS}</g></g><circle class="moon" cx="12" cy="12" r="5.6"/></svg>`;
  let onTurn = () => {};
  function label(pole) { return pole === "light" ? "Turn the jar to its dark face" : "Turn the jar to its bright face"; }
  function refresh() {
    const pole = document.documentElement.dataset.pole || "light", b = document.getElementById("pole-toggle");
    if (b) { b.title = label(pole); b.setAttribute("aria-label", label(pole)); b.setAttribute("aria-pressed", String(pole === "dark")); }
    const t = document.getElementById("btn-turn");
    if (t) t.textContent = pole === "light" ? "☾ Turn to the dark face" : "☀ Turn to the bright face";
    hint();
  }
  // the OS colour scheme is only a hint: when it prefers the other face, the toggle breathes
  const mq = window.matchMedia && matchMedia("(prefers-color-scheme: dark)");
  function hint() {
    const b = document.getElementById("pole-toggle"); if (!b || !mq) return;
    b.classList.toggle("beckons", (mq.matches ? "dark" : "light") !== (document.documentElement.dataset.pole || "light"));
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", hint);
  function build() {
    const b = document.createElement("button");
    b.id = "pole-toggle"; b.className = "pole-toggle"; b.type = "button"; b.innerHTML = TOGGLE;
    b.addEventListener("click", () => onTurn());
    document.body.appendChild(b);
    const menu = document.querySelector("#title .menu");
    if (menu) {
      const t = document.createElement("button");
      t.className = "btn ghost turn-btn"; t.id = "btn-turn"; t.type = "button";
      t.addEventListener("click", () => onTurn());
      menu.appendChild(t);
    }
    refresh();
  }
  document.addEventListener("DOMContentLoaded", build);

  /* ---------- public API ---------- */
  window.Duality = {
    PAIRS, other, seeded, veil, refresh,
    get turning() { return turning; },
    useSave(fn) { getSave = fn; },
    /** What the toggle (and the title button) does: the app turns the jar. */
    onTurn(fn) { onTurn = fn; },
    pairOf: (id) => byId[id] || null,
    /** The twin of this entangled seal is broken (on the other face). */
    twinBroken: (id) => !!byId[id] && solved(byId[id].twin.id),
    /** Both twins broken. */
    resolved: (i) => solved(PAIRS[i].light.id) && solved(PAIRS[i].dark.id),
    resolvedCount() { return PAIRS.filter((_, i) => this.resolved(i)).length; },
    /** The twin was measured and this side was not: the next measurement here inherits the twin's scramble. */
    inherits(id) { const r = seedRec(id); return !!r && r[byId[id].twinPole] && !r[byId[id].pole]; },
    /** This side was measured and the twin was not: the twin will inherit this scramble. */
    twinWillInherit(id) { const r = seedRec(id); return !!r && r[byId[id].pole] && !r[byId[id].twinPole]; },
    /** Measure an entangled seal: returns the scramble seed shared with its twin (or a fresh one). */
    measure(id) {
      const p = byId[id]; if (!p) return null;
      const q = readQ(); q.seeds = q.seeds || {};
      let r = q.seeds[p.i];
      if (!r || r[p.pole]) r = { seed: (Math.random() * 4294967296) >>> 0, light: false, dark: false };
      r[p.pole] = true; q.seeds[p.i] = r; writeQ(q);
      return r.seed;
    },
  };
})();
