/* Pharmakon — "broken tape" score.
   Plays one Creative Commons track per hunger (Kevin MacLeod, CC BY; see assets/credits.json) and breaks it
   live with the Web Audio API. Nothing is pre-rendered: the damage is generated every time, so the score
   never quite repeats. Each hunger breaks the music its own way, and each game phase breaks it harder.

     hunger      how the tape breaks (pharmacology → audio)
     ─────────   ────────────────────────────────────────────────────────────────────────────────
     apothecary  dusty shelf: a little crackle and wow                                   (menus, atlas)
     vine        depressant: slowed, slurred wow, muffled, the odd tape-stop
     poppy       opioid: very slow and dark, long echoes, nodding tape-stops
     coca        stimulant: sped up, bit-crushed, jittery stutters
     smoke       cannabinoid: dub echo, dark filter, time stretches
     visions     psychedelic: deep pitch bends, reversed slices, echo
     elixir      biohacking: digital — bit-crush, dropouts, clean stutters
     jar         the finale: a little of everything

     phase      screens                          breakage
     ─────────  ───────────────────────────────  ──────────────────────────────────────────
     map        title, atlas, codex, credits     light (apothecary theme)
     story      prologue, intros/outros          lightest: soft, slow, distant
     city       cabinet chart                    medium
     puzzle     solving a seal                   medium, darker and quieter so you can think
     challenge  last seal of a cabinet, finale   heavy: faster, crushed, frequent glitches

   API (same as the original synth engine, so app.js barely changed):
     Music.setScene(themeId, phase) · unlock() · setEnabled() · setVolume() · setSfxEnabled()
     stinger() · sfx(kind, pitch) · playing · phase · themes · tracks · ready(id) · stats */
(function () {
  "use strict";
  const R = Math.random, pick = (a) => a[Math.floor(R() * a.length)];
  const BASE = "assets/music/";

  /* character of each hunger's breakage (1 = nominal; scaled by the phase) */
  const THEMES = {
    apothecary: { rate: 0.98, lp: 6000, crush: 0, wow: 0.6, flutter: 0.3, echo: 0.12, crackle: 0.8, glitch: 0.35, moves: { stutter: 2, stop: 1, drop: 1 }, sfx: 880 },
    vine: { rate: 0.93, lp: 3400, crush: 0, wow: 1.4, flutter: 0.3, echo: 0.2, crackle: 0.7, glitch: 0.5, moves: { stop: 3, stutter: 1, drop: 1 }, sfx: 660 },
    poppy: { rate: 0.85, lp: 2100, crush: 0, wow: 0.9, flutter: 0.1, echo: 0.5, crackle: 0.5, glitch: 0.35, moves: { stop: 4, reverse: 1 }, sfx: 520 },
    coca: { rate: 1.08, lp: 11000, crush: 6, wow: 0.2, flutter: 1.2, echo: 0.08, crackle: 0.3, glitch: 1.0, moves: { stutter: 5, drop: 2, skip: 1 }, sfx: 1320 },
    smoke: { rate: 0.95, lp: 2800, crush: 0, wow: 0.5, flutter: 0.2, echo: 0.65, crackle: 0.6, glitch: 0.45, moves: { stutter: 1, stop: 2, reverse: 1 }, sfx: 740 },
    visions: { rate: 1.0, lp: 7000, crush: 0, wow: 2.6, flutter: 0.4, echo: 0.5, crackle: 0.3, glitch: 0.7, moves: { reverse: 4, stutter: 1, stop: 1 }, sfx: 990 },
    elixir: { rate: 1.02, lp: 9000, crush: 5, wow: 0.2, flutter: 0.6, echo: 0.2, crackle: 0.1, glitch: 0.9, moves: { drop: 3, stutter: 3, skip: 1 }, sfx: 1175 },
    jar: { rate: 0.97, lp: 5000, crush: 7, wow: 1.0, flutter: 0.5, echo: 0.4, crackle: 0.6, glitch: 0.7, moves: { stutter: 2, stop: 2, reverse: 2, drop: 1 }, sfx: 784 },
  };
  const PHASES = {
    map: { k: 0.6, rate: 1, lp: 1, gain: 0.9 },
    story: { k: 0.35, rate: 0.96, lp: 0.65, gain: 0.75 },
    city: { k: 0.75, rate: 1, lp: 1, gain: 1 },
    puzzle: { k: 0.9, rate: 0.98, lp: 0.7, gain: 0.72 },
    challenge: { k: 1.45, rate: 1.05, lp: 1.15, gain: 1 },
  };

  let ac = null, comp = null, master = null, sfxBus = null, noiseBuf = null;
  let enabled = true, volume = 0.6, sfxOn = true, unlocked = false;
  let want = { id: null, phase: "map" }, cur = null;
  const buffers = new Map(), loading = new Map(), reversed = new Map();
  const stats = { glitches: 0, loaded: [], fallback: false, errors: 0 };
  let fallbackEl = null;

  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = enabled ? volume : 0; master.connect(comp);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(comp);
      // sparse vinyl crackle: mostly silence with random clicks
      const len = ac.sampleRate * 3; noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = R() < 0.0009 ? (R() * 2 - 1) * (0.4 + R() * 0.6) : (R() * 2 - 1) * 0.015;
    }
    return ac;
  }

  /* ---------- loading ---------- */
  function load(id) {
    if (buffers.has(id)) return Promise.resolve(buffers.get(id));
    if (loading.has(id)) return loading.get(id);
    const p = fetch(BASE + id + ".mp3")
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => ctx().decodeAudioData(ab, res, rej)))
      .then((buf) => { buffers.set(id, buf); stats.loaded.push(id); loading.delete(id); return buf; })
      .catch((e) => { loading.delete(id); stats.errors++; throw e; });
    loading.set(id, p);
    return p;
  }
  function reversedOf(id) {
    if (reversed.has(id)) return reversed.get(id);
    const b = buffers.get(id), r = ac.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), t = r.getChannelData(c); for (let i = 0, n = s.length; i < n; i++) t[i] = s[n - 1 - i]; }
    reversed.set(id, r); return r;
  }
  const crushCurve = (bits) => {
    const n = 2048, c = new Float32Array(n), steps = Math.pow(2, bits);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.round(x * steps) / steps; }
    return c;
  };

  /* ---------- a voice: one track running through its own broken-tape chain ----------
     src ─► srcGain ─► wow (modulated delay) ─► lowpass ─┬─► dry ───────────┬─► echo send ─► out ─► master
     glitch slices ─────┘                                 └─► crusher ─► wet ┘                ▲
     crackle ─────────────────────────────────────────────────────────────────────────────────┘ */
  function makeVoice(id, buf) {
    const t = ac.currentTime, v = { id, buf, nodes: [], timers: [] };
    const N = (node) => { v.nodes.push(node); return node; };
    v.out = N(ac.createGain()); v.out.gain.value = 0; v.out.connect(master);
    v.srcGain = N(ac.createGain());
    v.wow = N(ac.createDelay(0.2)); v.wow.delayTime.value = 0.03;
    v.lfo = N(ac.createOscillator()); v.lfo.frequency.value = 0.55; v.lfoGain = N(ac.createGain()); v.lfoGain.gain.value = 0;
    v.lfo.connect(v.lfoGain).connect(v.wow.delayTime);
    v.flut = N(ac.createOscillator()); v.flut.frequency.value = 6.5; v.flutGain = N(ac.createGain()); v.flutGain.gain.value = 0;
    v.flut.connect(v.flutGain).connect(v.wow.delayTime);
    v.lp = N(ac.createBiquadFilter()); v.lp.type = "lowpass"; v.lp.Q.value = 0.7;
    v.hp = N(ac.createBiquadFilter()); v.hp.type = "highpass"; v.hp.frequency.value = 40;
    v.dry = N(ac.createGain()); v.crush = N(ac.createWaveShaper()); v.wet = N(ac.createGain()); v.wet.gain.value = 0;
    v.sum = N(ac.createGain());
    v.echo = N(ac.createDelay(1.5)); v.echo.delayTime.value = 0.42; v.fb = N(ac.createGain()); v.fb.gain.value = 0.38;
    v.echoLp = N(ac.createBiquadFilter()); v.echoLp.type = "lowpass"; v.echoLp.frequency.value = 1800;
    v.send = N(ac.createGain()); v.send.gain.value = 0;
    v.srcGain.connect(v.wow).connect(v.lp).connect(v.hp);
    v.hp.connect(v.dry).connect(v.sum); v.hp.connect(v.crush).connect(v.wet).connect(v.sum);
    v.sum.connect(v.out);
    v.sum.connect(v.send).connect(v.echo).connect(v.echoLp).connect(v.fb).connect(v.echo); v.echoLp.connect(v.out);
    v.crackle = N(ac.createBufferSource()); v.crackle.buffer = noiseBuf; v.crackle.loop = true;
    v.crackleGain = N(ac.createGain()); v.crackleGain.gain.value = 0;
    v.crackle.connect(v.crackleGain).connect(v.out);
    v.lfo.start(t); v.flut.start(t); v.crackle.start(t);
    v.offset = R() * buf.duration * 0.5;
    startSrc(v, v.offset, t);
    return v;
  }
  function startSrc(v, offset, when) {
    if (v.src) { try { v.src.stop(when); } catch (e) { /* already stopped */ } }
    const s = ac.createBufferSource(); s.buffer = v.buf; s.loop = true;
    s.playbackRate.value = v.rate || 1; s.connect(v.srcGain); s.start(when, offset % v.buf.duration);
    s.onended = () => { try { s.disconnect(); } catch (e) { /* ignore */ } };
    v.src = s; v.t0 = when; v.off0 = offset;
  }
  // approximate play position (ignores the brief tape-stop ramps)
  const position = (v) => (v.off0 + Math.max(0, ac.currentTime - v.t0) * (v.rate || 1)) % v.buf.duration;

  /* apply the hunger × phase profile, smoothly */
  function shape(v, phase, glide = 1.2) {
    const T = THEMES[v.id], P = PHASES[phase] || PHASES.city, k = P.k, t = ac.currentTime, tc = glide / 3;
    v.phase = phase; v.k = k;
    v.rate = T.rate * P.rate;
    v.src.playbackRate.setTargetAtTime(v.rate, t, tc);
    v.lp.frequency.setTargetAtTime(Math.min(16000, T.lp * P.lp), t, tc);
    v.lfoGain.gain.setTargetAtTime(T.wow * 0.0022 * k, t, tc);
    v.lfo.frequency.setTargetAtTime(0.35 + 0.3 * k, t, tc);
    v.flutGain.gain.setTargetAtTime(T.flutter * 0.00035 * k, t, tc);
    const bits = T.crush ? Math.max(3, Math.round(T.crush - (k > 1.2 ? 2 : k > 0.8 ? 1 : 0))) : 0;
    if (bits && v.bits !== bits) { v.crush.curve = crushCurve(bits); v.bits = bits; }
    v.wet.gain.setTargetAtTime(bits ? Math.min(0.8, 0.4 * k) : 0, t, tc);
    v.dry.gain.setTargetAtTime(bits ? 1 - Math.min(0.5, 0.25 * k) : 1, t, tc);
    v.send.gain.setTargetAtTime(Math.min(0.8, T.echo * k), t, tc);
    v.crackleGain.gain.setTargetAtTime(T.crackle * 0.05 * Math.max(0.5, k), t, tc);
    v.level = P.gain;
    if (!v.fading) v.out.gain.setTargetAtTime(P.gain, t, tc);
  }

  /* ---------- glitches: the "broken" part ---------- */
  function glitch(v, kind) {
    if (!v || v.fading || !ac || ac.state !== "running") return;
    const T = THEMES[v.id], t = ac.currentTime + 0.02, rate = v.rate || 1;
    if (!kind) { const bag = []; for (const [m, w] of Object.entries(T.moves)) for (let i = 0; i < w; i++) bag.push(m); kind = pick(bag); }
    stats.glitches++; v.lastGlitch = kind;
    const g = v.srcGain.gain;
    if (kind === "stutter") {
      const L = pick([0.06, 0.09, 0.125, 0.18, 0.25]) / rate, n = 2 + Math.floor(R() * (v.k > 1.2 ? 8 : 5)), pos = position(v);
      slice(v, v.buf, pos, L, n, t);
      g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.01); g.setValueAtTime(0, t + L * n); g.linearRampToValueAtTime(1, t + L * n + 0.02);
    } else if (kind === "stop") {
      const d = 0.5 + R() * 0.6, low = rate * (0.15 + R() * 0.2);
      const pr = v.src.playbackRate; pr.cancelScheduledValues(t); pr.setValueAtTime(rate, t);
      pr.linearRampToValueAtTime(low, t + d); pr.linearRampToValueAtTime(rate, t + d * 1.8);
      g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.25, t + d); g.linearRampToValueAtTime(1, t + d * 1.8);
    } else if (kind === "drop") {
      const d = 0.06 + R() * 0.22;
      g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.005); g.setValueAtTime(0, t + d); g.linearRampToValueAtTime(1, t + d + 0.01);
    } else if (kind === "reverse") {
      const L = 0.5 + R() * 0.9, rb = reversedOf(v.id), pos = v.buf.duration - position(v);
      slice(v, rb, Math.max(0, pos), L, 1, t, 0.9);
      g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.1, t + 0.05); g.setValueAtTime(0.1, t + L); g.linearRampToValueAtTime(1, t + L + 0.08);
    } else if (kind === "skip") {
      g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.004); g.linearRampToValueAtTime(1, t + 0.03);
      startSrc(v, position(v) + (R() < 0.5 ? -1 : 1) * (0.3 + R() * 1.5) + v.buf.duration, t + 0.004);
      v.src.playbackRate.value = rate;
    }
  }
  function slice(v, buf, pos, L, repeats, t, gain = 1) {
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = repeats > 1; s.playbackRate.value = v.rate || 1;
    const start = Math.min(pos, buf.duration - L - 0.01);
    s.loopStart = start; s.loopEnd = start + L;
    const sg = ac.createGain(); sg.gain.value = gain;
    s.connect(sg).connect(v.wow);
    s.start(t, start); s.stop(t + L * repeats + 0.01);
    s.onended = () => { s.disconnect(); sg.disconnect(); };
  }
  function scheduleGlitches(v) {
    const tick = () => {
      if (!v.alive) return;
      const T = THEMES[v.id], p = T.glitch * (v.k || 0.7) * 0.11; // per 0.5 s
      if (R() < p) glitch(v);
      v.timer = setTimeout(tick, 500);
    };
    v.timer = setTimeout(tick, 1500);
  }

  /* ---------- scene management ---------- */
  function fadeOut(v, dur = 2.5) {
    if (!v || v.fading) return;
    v.fading = true; v.alive = false; clearTimeout(v.timer);
    const t = ac.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.linearRampToValueAtTime(0, t + dur);
    setTimeout(() => {
      try { v.src.stop(); v.lfo.stop(); v.flut.stop(); v.crackle.stop(); } catch (e) { /* ignore */ }
      v.nodes.forEach((n) => { try { n.disconnect(); } catch (e) { /* ignore */ } });
      try { v.src.disconnect(); } catch (e) { /* ignore */ }
    }, dur * 1000 + 200);
  }
  function apply() {
    if (!unlocked || !ctx() || !want.id) return; // nothing chosen yet (e.g. woken while the bright face is showing)
    const { id, phase } = want;
    if (stats.fallback) return applyFallback();
    if (cur && cur.id === id) { shape(cur, phase); return; }
    if (cur) { fadeOut(cur); cur = null; }
    load(id).then((buf) => {
      if (want.id !== id || (cur && cur.id === id)) return;
      if (cur) fadeOut(cur);
      const v = makeVoice(id, buf); v.alive = true; cur = v;
      shape(v, want.phase, 0.01);
      v.out.gain.cancelScheduledValues(ac.currentTime); v.out.gain.setValueAtTime(0, ac.currentTime); v.out.gain.linearRampToValueAtTime(v.level, ac.currentTime + 2.5);
      scheduleGlitches(v);
    }).catch(() => {
      // fetch() is blocked on file:// pages: fall back to a plain <audio> element (unbroken, but still the right track)
      stats.fallback = true; applyFallback();
    });
  }
  function applyFallback() {
    const { id, phase } = want, T = THEMES[id], P = PHASES[phase] || PHASES.city;
    if (!fallbackEl) { fallbackEl = new Audio(); fallbackEl.loop = true; }
    if (!fallbackEl.src.endsWith(BASE + id + ".mp3")) fallbackEl.src = BASE + id + ".mp3";
    fallbackEl.playbackRate = T.rate * P.rate; fallbackEl.preservesPitch = false;
    fallbackEl.volume = enabled ? Math.min(1, volume * P.gain) : 0;
    if (enabled) fallbackEl.play().catch(() => {}); else fallbackEl.pause();
  }

  /* ---------- sound effects: glass and pill-bottle clicks, pitched per hunger ---------- */
  function clink(f, t, v = 0.08, dur = 0.5) {
    for (const [m, a] of [[1, 1], [2.76, 0.5], [5.4, 0.25]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    }
  }
  function rattle(t, n = 4, v = 0.05) {
    for (let i = 0; i < n; i++) {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), at = t + i * (0.025 + R() * 0.03);
      s.buffer = noiseBuf; f.type = "bandpass"; f.frequency.value = 2500 + R() * 2500; f.Q.value = 4;
      g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
      s.connect(f).connect(g).connect(sfxBus); s.start(at, R() * 2, 0.06);
      s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
    }
  }
  const sfxRoot = () => (THEMES[want.id] || THEMES.apothecary).sfx;

  window.MusicDark = {
    ctx,
    themes: Object.keys(THEMES),
    phases: Object.keys(PHASES),
    get tracks() { return (window.MUSIC_CREDITS || []).slice(); },
    stats,
    setScene(id, phase = "city") { want = { id: THEMES[id] ? id : "apothecary", phase: PHASES[phase] ? phase : "city" }; apply(); },
    setTheme(id, focus = false) { this.setScene(id, focus ? "puzzle" : id === "apothecary" ? "map" : "city"); },
    unlock() {
      if (!ctx()) return;
      if (ac.state === "suspended") ac.resume();
      if (!unlocked) { unlocked = true; if (want.id) apply(); }
    },
    ready(id) { return ctx() ? load(id).then(() => true, () => false) : Promise.resolve(false); },
    setEnabled(on) {
      enabled = !!on;
      if (ac) master.gain.setTargetAtTime(enabled ? volume : 0, ac.currentTime, 0.25);
      if (stats.fallback) applyFallback();
      else if (!enabled && cur) { fadeOut(cur, 1); cur = null; } // asleep (music off, or the jar turned to the light): stop the tape
      else if (enabled && want.id) apply();
    },
    setVolume(v) { volume = v; if (ac && enabled) master.gain.setTargetAtTime(v, ac.currentTime, 0.2); if (stats.fallback) applyFallback(); },
    setSfxEnabled(on) { sfxOn = !!on; },
    /** victory: rewind the tape (a reversed slice) and ring a run of glass */
    stinger() {
      if (!ac || !unlocked) return;
      const t = ac.currentTime + 0.03, f = sfxRoot();
      if (cur && !cur.fading) glitch(cur, "reverse");
      [1, 1.25, 1.5, 2].forEach((m, i) => clink(f * m, t + 0.12 + i * 0.11, 0.07, 1.4));
    },
    sfx(kind = "tick", p = 1) {
      if (!sfxOn || !ctx() || !unlocked) return;
      const t = ac.currentTime + 0.005, f = sfxRoot() * (0.9 + 0.2 * Math.min(1, p));
      if (kind === "tick") clink(f * 2, t, 0.035, 0.18);
      else if (kind === "select") { clink(f * 1.5, t, 0.04, 0.25); }
      else if (kind === "open") { rattle(t, 5, 0.06); clink(f, t + 0.16, 0.04, 0.6); }
      else if (kind === "solve") [1, 1.25, 1.5, 2].forEach((m, i) => clink(f * m, t + i * 0.1, 0.06, 1));
    },
    get playing() { return cur && !cur.fading ? cur.id : null; },
    get phase() { return cur && !cur.fading ? cur.phase : null; },
    get wanted() { return Object.assign({}, want); },
  };
  if (/[?&]debug\b/.test(location.search)) { window.MusicDark._master = () => master; window.MusicDark._glitch = (k) => { glitch(cur, k); return cur ? cur.lastGlitch : null; }; window.MusicDark._voice = () => cur; }
})();
