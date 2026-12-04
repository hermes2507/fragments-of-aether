/* The Fragments of Aether — generative ambient score (Web Audio, no audio files).

   Structure (modelled on the classic region-based picture-puzzle soundtrack layout: a world-map theme,
   then a "city" and a "puzzle" cue per region, plus a special challenge cue). All music here is original:

     phase      used for                               arrangement
     ─────────  ─────────────────────────────────────  ───────────────────────────────────────────────
     map        title, atlas, codex, credits           cosmos theme: bells, pads, space hum
     city       realm chart                            the realm's motif plus variations, counter-melody, full percussion
     puzzle     solving a seal                         steady ostinato pulse, soft pads, rare motif fragments
     challenge  final seal of a realm, finale seals    faster, 16th ostinato, tense chords, low motif, driving drum
     story      prologue, realm intros/outros, epilogue slower narration bed: drones, long pads, one soft motif + answer, no drums

   Each realm has a composed motif (scale degrees × 16th-note lengths) that returns with variations,
   so every region has a recognisable tune rather than pure noodling.

   API: Music.setScene(themeId, phase) · unlock() · setEnabled() · setVolume() · stinger() · sfx(kind, pitch)
        setSfxEnabled() · setTheme(id, focus) (legacy alias) · playing / phase */
(function () {
  "use strict";
  let ac = null, master = null, revIn = null, sfxBus = null, noiseBuf = null;
  let enabled = true, volume = 0.6, sfxOn = true, unlocked = false;
  let cur = null;
  let want = { id: null, phase: "map" };
  const ksCache = new Map();
  const R = Math.random, pick = (a) => a[Math.floor(R() * a.length)];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = enabled ? volume : 0; master.connect(comp);
      const reverb = ac.createConvolver();
      const len = ac.sampleRate * 4.5, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      reverb.buffer = ir;
      revIn = ac.createGain(); revIn.gain.value = 0.55;
      revIn.connect(reverb).connect(master);
      // sound effects bypass the music volume (own on/off); their reverb send is separate too
      sfxBus = { dry: ac.createGain(), wet: ac.createGain() };
      sfxBus.dry.gain.value = 0.9; sfxBus.wet.gain.value = 0.5;
      sfxBus.dry.connect(comp);
      const sfxVerb = ac.createConvolver(); sfxVerb.buffer = ir; sfxBus.wet.connect(sfxVerb).connect(comp);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
      const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    }
    return ac;
  }

  /* ---------------- instruments ---------------- */
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  function out(bus, node, wet = 0.5) {
    node.connect(bus.dry);
    const s = ac.createGain(); s.gain.value = wet; node.connect(s).connect(bus.wet);
  }
  function osc(type, f, t, end) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; }
  function noise(t, end) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t, R() * 2); s.stop(end); return s; }

  /** Karplus-Strong plucked string, rendered once per (pitch, timbre) and cached (bounded). */
  function ksBuffer(f, dur, bright, decay) {
    const sr = ac.sampleRate, p = Math.max(2, Math.round(sr / f));
    const key = `${p}|${bright}|${decay}|${dur}`;
    if (ksCache.has(key)) return ksCache.get(key);
    const N = Math.floor(sr * dur), b = ac.createBuffer(1, N, sr), y = b.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < p; i++) { const n = R() * 2 - 1; prev = prev + bright * (n - prev); y[i] = prev; }
    for (let i = p; i < N; i++) y[i] = decay * 0.5 * (y[i - p] + y[i - p - 1 >= 0 ? i - p - 1 : 0]);
    if (ksCache.size > 160) ksCache.delete(ksCache.keys().next().value);
    ksCache.set(key, b); return b;
  }
  const I = {
    pluck(bus, t, f, v, o = {}) { // oud, kantele, guzheng, lyre, santoor, tanpura
      const s = ac.createBufferSource(); s.buffer = ksBuffer(f, o.dur || 2.5, o.bright ?? 0.5, o.decay ?? 0.996);
      const g = ac.createGain(); g.gain.value = v;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp || 4000;
      s.connect(lp).connect(g); out(bus, g, o.wet ?? 0.45);
      if (o.bend) { s.playbackRate.setValueAtTime(Math.pow(2, -o.bend / 12), t); s.playbackRate.linearRampToValueAtTime(1, t + 0.18); }
      s.start(t); s.stop(t + (o.dur || 2.5));
    },
    flute(bus, t, f, v, o = {}) { // ney, bansuri, xiao, ocarina, willow flute, nose flute
      const dur = o.dur || 1.2, a = Math.min(o.attack ?? 0.12, dur * 0.5), end = t + a + dur + 0.6;
      const g = ac.createGain(); env(g, t, a, v, dur, 0.5);
      const o1 = osc("sine", f, t, end), o2 = osc("triangle", f * 2, t, end), g2 = ac.createGain(); g2.gain.value = o.edge ?? 0.12;
      if (o.from) { o1.frequency.setValueAtTime(o.from, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.16); o2.frequency.setValueAtTime(o.from * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.16); }
      const lfo = osc("sine", 4.5 + R(), t, end), ld = ac.createGain();
      ld.gain.setValueAtTime(0, t); ld.gain.linearRampToValueAtTime(f * (o.vib ?? 0.007), t + 0.5);
      lfo.connect(ld); ld.connect(o1.frequency); ld.connect(o2.frequency);
      const n = noise(t, end), bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f * 2; bp.Q.value = 1.2;
      const ng = ac.createGain(); ng.gain.value = o.breath ?? 0.35;
      o1.connect(g); o2.connect(g2).connect(g); n.connect(bp).connect(ng).connect(g);
      out(bus, g, o.wet ?? 0.6);
    },
    reed(bus, t, f, v, o = {}) { // aulos / duduk-like
      const dur = o.dur || 1.5, end = t + dur + 1;
      const g = ac.createGain(); env(g, t, 0.18, v, dur, 0.6);
      const a = osc("sawtooth", f, t, end), b = osc("sawtooth", f * 1.004, t, end);
      if (o.from) [a, b].forEach((x, i) => { x.frequency.setValueAtTime(o.from * (i ? 1.004 : 1), t); x.frequency.exponentialRampToValueAtTime(f * (i ? 1.004 : 1), t + 0.2); });
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = f * 3; lp.Q.value = 3;
      a.connect(lp); b.connect(lp); lp.connect(g); out(bus, g, o.wet ?? 0.55);
    },
    horn(bus, t, f, v, o = {}) { // lur, conch
      const dur = o.dur || 2.5, end = t + dur + 1.5;
      const g = ac.createGain(); env(g, t, o.attack ?? 0.6, v, dur, 1.2);
      const a = osc("sawtooth", f, t, end), b = osc("sawtooth", f * 0.997, t, end);
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 1.5;
      lp.frequency.setValueAtTime(f * 0.8, t); lp.frequency.linearRampToValueAtTime(f * 3.2, t + 0.9); lp.frequency.linearRampToValueAtTime(f * 1.2, t + dur + 1);
      a.connect(lp); b.connect(lp); lp.connect(g); out(bus, g, o.wet ?? 0.7);
    },
    bell(bus, t, f, v, o = {}) { // FM bell / glass
      const dur = o.dur || 4, end = t + dur;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, end);
      const c = osc("sine", f, t, end), m = osc("sine", f * (o.ratio || 3.5), t, end), mg = ac.createGain();
      mg.gain.setValueAtTime(f * (o.index || 1.6), t); mg.gain.exponentialRampToValueAtTime(1, t + dur * 0.6);
      m.connect(mg).connect(c.frequency); c.connect(g); out(bus, g, o.wet ?? 0.8);
    },
    wood(bus, t, f, v, o = {}) { // tun log drum, marimba
      const end = t + (o.dur || 0.6), g = ac.createGain();
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, end);
      const a = osc("sine", f, t, end), b = osc("sine", f * 3.9, t, end), bg = ac.createGain();
      bg.gain.setValueAtTime(0.35, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      a.connect(g); b.connect(bg).connect(g); out(bus, g, o.wet ?? 0.35);
    },
    pad(bus, t, freqs, v, o = {}) { // strings / choir
      const dur = o.dur || 8, a = Math.min(o.attack || 2.5, dur * 0.5), end = t + dur + 3;
      const g = ac.createGain(); env(g, t, a, v, Math.max(0.05, dur - a), 2.5);
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp || 1200; lp.Q.value = 0.7;
      freqs.forEach((f) => [-6, 6].forEach((ct) => { const x = osc(o.type || "sawtooth", f, t, end); x.detune.value = ct + (R() * 4 - 2); x.connect(lp); }));
      if (o.vowel) { const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = o.vowel; bp.Q.value = 2; lp.connect(bp).connect(g); const dg = ac.createGain(); dg.gain.value = 0.35; lp.connect(dg).connect(g); }
      else lp.connect(g);
      out(bus, g, o.wet ?? 0.8);
    },
  };

  /* ---------------- percussion ---------------- */
  function membrane(bus, t, f0, f1, decay, v, nz = 0, nf = 1500, wet = 0.3) {
    const end = t + decay + 0.05, g = ac.createGain();
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    const o = osc("sine", f0, t, end); o.frequency.exponentialRampToValueAtTime(f1, t + decay * 0.6); o.connect(g);
    if (nz) { const n = noise(t, t + 0.12), bp = ac.createBiquadFilter(), ng = ac.createGain(); bp.type = "bandpass"; bp.frequency.value = nf; bp.Q.value = 0.8; ng.gain.setValueAtTime(nz, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); n.connect(bp).connect(ng).connect(g); }
    out(bus, g, wet);
  }
  const P = {
    doum: (b, t, v) => membrane(b, t, 110, 58, 0.55, v, 0.2, 400),
    tek: (b, t, v) => membrane(b, t, 420, 380, 0.09, v * 0.6, 0.6, 2600),
    deep: (b, t, v) => membrane(b, t, 70, 42, 1.4, v, 0.1, 200, 0.5),
    ge: (b, t, v) => { const end = t + 0.9, g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); const o = osc("sine", 95, t, end); o.frequency.linearRampToValueAtTime(125, t + 0.25); o.connect(g); out(b, g, 0.3); },
    na: (b, t, v) => { I.wood(b, t, 540, v * 0.6, { dur: 0.35, wet: 0.3 }); membrane(b, t, 1100, 1050, 0.05, v * 0.25, 0.5, 4000); },
    shaker: (b, t, v) => { const n = noise(t, t + 0.2), hp = ac.createBiquadFilter(), g = ac.createGain(); hp.type = "highpass"; hp.frequency.value = 6000; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); n.connect(hp).connect(g); out(b, g, 0.25); },
    block: (b, t, v) => I.wood(b, t, 820, v * 0.5, { dur: 0.12, wet: 0.4 }),
    log: (b, t, v) => I.wood(b, t, pick([196, 233, 262]), v * 0.8, { dur: 0.35, wet: 0.35 }),
    pahu: (b, t, v) => membrane(b, t, 85, 55, 0.9, v, 0.15, 300, 0.45),
    gong: (b, t, v) => { [1, 1.48, 2.11, 2.69, 3.33].forEach((r, i) => { const end = t + 7, g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v / (i + 1.5), t + 0.08 + i * 0.05); g.gain.exponentialRampToValueAtTime(0.0001, end); const o = osc("sine", 98 * r, t, end); o.frequency.linearRampToValueAtTime(98 * r * 0.985, end); o.connect(g); out(b, g, 0.9); }); },
    frame: (b, t, v) => membrane(b, t, 140, 90, 0.4, v * 0.7, 0.3, 900),
    pulse: (b, t, v) => membrane(b, t, 58, 40, 0.5, v * 0.9, 0, 0, 0.2), // soft low heartbeat
  };

  /* ---------------- soundscape beds & drones ---------------- */
  function bed(bus, kind, t, k = 1) {
    const stops = [];
    const n = noise(t, t + 36000), g = ac.createGain(); g.gain.value = 0;
    const f = ac.createBiquadFilter(); n.connect(f).connect(g); out(bus, g, 0.3); stops.push(n);
    const lfo = ac.createOscillator(), ld = ac.createGain(); lfo.start(t); stops.push(lfo);
    if (kind === "wind") { f.type = "bandpass"; f.Q.value = 4; f.frequency.value = 500; lfo.frequency.value = 0.07; ld.gain.value = 320; lfo.connect(ld).connect(f.frequency); g.gain.linearRampToValueAtTime(0.05 * k, t + 5); }
    else if (kind === "ocean") { f.type = "lowpass"; f.frequency.value = 700; lfo.frequency.value = 0.09; ld.gain.value = 0.04 * k; lfo.connect(ld).connect(g.gain); g.gain.linearRampToValueAtTime(0.06 * k, t + 5); }
    else if (kind === "forest") { f.type = "highpass"; f.frequency.value = 4500; lfo.frequency.value = 0.05; ld.gain.value = 0.006 * k; lfo.connect(ld).connect(g.gain); g.gain.linearRampToValueAtTime(0.012 * k, t + 5); }
    else if (kind === "space") { f.type = "lowpass"; f.frequency.value = 260; lfo.frequency.value = 0.04; ld.gain.value = 120; lfo.connect(ld).connect(f.frequency); g.gain.linearRampToValueAtTime(0.06 * k, t + 6); }
    else if (kind === "river") { f.type = "bandpass"; f.Q.value = 0.6; f.frequency.value = 1200; lfo.frequency.value = 0.11; ld.gain.value = 300; lfo.connect(ld).connect(f.frequency); g.gain.linearRampToValueAtTime(0.025 * k, t + 5); }
    return stops;
  }
  function drone(bus, t, spec, root) {
    const f = mtof(root + spec.n), stops = [];
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(spec.v, t + 6);
    const lp = ac.createBiquadFilter(); lp.type = spec.bp ? "bandpass" : "lowpass"; lp.frequency.value = spec.lp || 500; lp.Q.value = spec.bp ? 6 : 0.8;
    [-4, 4].forEach((d) => { const o = ac.createOscillator(); o.type = spec.type || "sawtooth"; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); stops.push(o); });
    const lfo = ac.createOscillator(), ld = ac.createGain(); lfo.frequency.value = 0.03 + R() * 0.05; ld.gain.value = (spec.lp || 500) * 0.4; lfo.connect(ld).connect(lp.frequency); lfo.start(t); stops.push(lfo);
    lp.connect(g); out(bus, g, 0.6);
    return stops;
  }

  /* ---------------- themes ----------------
     motif:  [[degree|null, length in 16ths], ...]  (null = rest)
     chords: scale-degree triads cycling every 2 bars (challenge derives tense neighbours from chords[0])
     ost:    ostinato voice; pattern = chord-tone index per step (null = rest; 3+ = next octave)
     perc:   16-step patterns per phase (city / puzzle / challenge) */
  const S = {
    hijaz: [0, 1, 4, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], minPent: [0, 3, 5, 7, 10],
    majPent: [0, 2, 4, 7, 9], dorian: [0, 2, 3, 5, 7, 9, 10], hexa: [0, 2, 4, 5, 7, 9], yaman: [0, 2, 4, 6, 7, 9, 11],
  };
  const THEMES = {
    // World map — D major pentatonic: bells, pads, deep-space hum
    cosmos: {
      root: 50, scale: S.majPent, bpm: 58, bed: "space",
      drones: [{ n: -12, v: 0.05, type: "triangle", lp: 400 }, { n: -5, v: 0.03, type: "triangle", lp: 600 }],
      chords: [[0, 2, 4], [1, 3, 5], [-1, 1, 3], [2, 4, 6]],
      pad: { v: 0.03, type: "triangle", lp: 1400 },
      motif: [[4, 6], [3, 2], [2, 8], [null, 4], [1, 4], [2, 4], [0, 12], [null, 8]],
      lead: { inst: "bell", oct: 1, v: 0.05, opts: { dur: 4 } },
      counter: { inst: "bell", oct: 2, v: 0.03, density: 0.3, steps: 4, opts: { dur: 5, ratio: 2.01, index: 0.8 } },
      ost: { inst: "bell", oct: 0, v: 0.022, pattern: [0, null, 2, null, 1, null, 3, null], opts: { dur: 2.5, index: 0.5 } },
      perc: { city: {}, puzzle: {}, challenge: { pulse: "x.......x......." } }, pv: 0.25,
      stinger: { inst: "bell", oct: 1, opts: { dur: 4 } },
      sfx: { inst: "bell", oct: 2, v: 0.03, opts: { dur: 0.9, index: 0.5, wet: 0.4 } },
    },
    // Kemet — Hijaz on D: ney flute melody, oud ostinato, darbuka maqsum, river
    kemet: {
      root: 50, scale: S.hijaz, bpm: 82, bed: "river",
      drones: [{ n: -12, v: 0.05, lp: 380 }, { n: -5, v: 0.022, lp: 500 }],
      chords: [[0, 2, 4], [0, 2, 4], [-1, 1, 3], [1, 3, 5]],
      pad: { v: 0.018, type: "sawtooth", lp: 700 },
      motif: [[4, 4], [5, 2], [4, 2], [3, 2], [2, 2], [1, 4], [2, 6], [null, 2], [3, 2], [2, 2], [1, 2], [0, 10]],
      lead: { inst: "flute", oct: 1, v: 0.09, glide: true, opts: { breath: 0.5, vib: 0.009 } },
      counter: { inst: "pluck", oct: 0, v: 0.2, density: 0.35, steps: 2, opts: { bright: 0.6, decay: 0.994, dur: 1.6, lp: 3000 } },
      ost: { inst: "pluck", oct: -1, v: 0.18, pattern: [0, null, 2, 1, 0, null, 2, null], opts: { bright: 0.55, decay: 0.993, dur: 1.4, lp: 2500 } },
      perc: { city: { doum: "x.......x.......", tek: "...x.x.....x.x..", frame: "..............x." },
              puzzle: { doum: "x.......x.......", tek: "......x.......x." },
              challenge: { doum: "x..x..x.x..x..x.", tek: "..x...x...x...x.", frame: "....x.......x..." } }, pv: 0.22,
      stinger: { inst: "flute", oct: 1, opts: { dur: 0.6, breath: 0.4 }, perc: "doum" },
      sfx: { inst: "pluck", oct: 1, v: 0.12, opts: { bright: 0.7, decay: 0.99, dur: 0.6, wet: 0.2 } },
    },
    // Norse — A Aeolian: willow-flute melody, kantele ostinato, lur horns, heartbeat drum, wind
    norse: {
      root: 45, scale: S.aeolian, bpm: 64, bed: "wind",
      drones: [{ n: -12, v: 0.055, lp: 260 }, { n: -5, v: 0.028, lp: 320 }, { n: 0, v: 0.022, bp: true, lp: 700 }],
      chords: [[0, 2, 4], [-2, 0, 2], [3, 5, 7], [4, 6, 8]],
      pad: { v: 0.025, type: "sawtooth", lp: 800 },
      motif: [[0, 4], [2, 4], [4, 8], [3, 2], [2, 2], [1, 4], [0, 8], [null, 4], [4, 4], [5, 2], [4, 2], [2, 8], [0, 16]],
      lead: { inst: "flute", oct: 1, v: 0.075, opts: { breath: 0.55, edge: 0.05, vib: 0.005 } },
      counter: { inst: "horn", oct: 0, v: 0.045, density: 0.5, steps: 16, leap: [0, 4, 3, -3], opts: { dur: 3 } },
      ost: { inst: "pluck", oct: 0, v: 0.15, pattern: [0, 1, 2, 1, 0, 1, 2, 1], opts: { bright: 0.45, decay: 0.997, dur: 2.5 } },
      perc: { city: { deep: "x..x............" }, puzzle: { deep: "x..............." }, challenge: { deep: "x..x....x..x....", frame: "....x.......x..." } }, pv: 0.32,
      stinger: { inst: "horn", oct: 0, opts: { dur: 2, attack: 0.15 }, perc: "deep" },
      sfx: { inst: "pluck", oct: 1, v: 0.1, opts: { bright: 0.4, decay: 0.99, dur: 0.7, wet: 0.3 } },
    },
    // Maya — E minor pentatonic: clay ocarina, tun marimba ostinato, log drum, rainstick, forest birds
    maya: {
      root: 52, scale: S.minPent, bpm: 90, bed: "forest", birds: true,
      drones: [{ n: -12, v: 0.035, type: "triangle", lp: 300 }],
      chords: [[0, 2, 4], [1, 3, 5], [0, 2, 4], [-1, 1, 3]],
      pad: null,
      motif: [[4, 2], [3, 2], [4, 4], [2, 4], [3, 2], [1, 2], [0, 8], [null, 4], [2, 2], [3, 2], [4, 2], [5, 2], [4, 4], [2, 4], [0, 12]],
      lead: { inst: "flute", oct: 1, v: 0.08, opts: { attack: 0.04, breath: 0.6, edge: 0.04, vib: 0.004 } },
      counter: { inst: "flute", oct: 2, v: 0.04, density: 0.25, steps: 2, opts: { dur: 0.3, attack: 0.03, breath: 0.7, edge: 0.02 } },
      ost: { inst: "wood", oct: 0, v: 0.15, pattern: [0, 2, 1, 0, 2, null, 1, 2], opts: { dur: 0.45 } },
      perc: { city: { log: "x..x..x...x.x...", shaker: "..x...x...x...x.", pahu: "x.......x..x...." },
              puzzle: { shaker: "....x.......x...", pahu: "x..............." },
              challenge: { log: "x.xx..x.x.xx..x.", shaker: "x.x.x.x.x.x.x.x.", pahu: "x..x..x.x......." } }, pv: 0.22,
      stinger: { inst: "flute", oct: 1, opts: { dur: 0.35, attack: 0.03, breath: 0.6 }, perc: "log" },
      sfx: { inst: "wood", oct: 1, v: 0.12, opts: { dur: 0.25, wet: 0.2 } },
    },
    // Hindu — raga Yaman on C#: bansuri with meend, tanpura cycle, santoor-like ostinato, tabla
    deva: {
      root: 49, scale: S.yaman, bpm: 68, bed: null, tanpura: true,
      drones: [{ n: -12, v: 0.03, type: "triangle", lp: 300 }],
      chords: [[0, 2, 4], [0, 2, 4], [1, 3, 5], [0, 2, 4]],
      pad: null,
      motif: [[-1, 4], [1, 4], [2, 8], [1, 2], [2, 2], [3, 4], [4, 8], [null, 4], [3, 2], [2, 2], [1, 4], [0, 12]],
      lead: { inst: "flute", oct: 1, v: 0.085, glide: true, opts: { breath: 0.4, vib: 0.006 } },
      counter: { inst: "flute", oct: 1, v: 0.05, density: 0.3, steps: 2, opts: { dur: 1.2, breath: 0.5 } },
      ost: { inst: "pluck", oct: 1, v: 0.09, pattern: [0, 2, 1, 2, 0, 2, 1, 2], opts: { bright: 0.85, decay: 0.993, dur: 1.2, lp: 6000 } },
      perc: { city: { ge: "x.....x...x.....", na: "..x.x...x...x.x." }, puzzle: { ge: "x.........x....." },
              challenge: { ge: "x..x..x...x..x..", na: "x.x.x.x.x.x.x.x." } }, pv: 0.18,
      stinger: { inst: "flute", oct: 1, opts: { dur: 0.6, breath: 0.4 }, perc: "ge" },
      sfx: { inst: "pluck", oct: 1, v: 0.1, opts: { bright: 0.9, decay: 0.99, dur: 0.6, wet: 0.25 } },
    },
    // Chinese — G gong pentatonic: guzheng melody with bends, xiao counter-line, woodblock, temple gong
    tian: {
      root: 55, scale: S.majPent, bpm: 68, bed: "wind", bedGain: 0.5,
      drones: [{ n: -24, v: 0.04, type: "triangle", lp: 300 }, { n: -17, v: 0.02, type: "triangle", lp: 400 }],
      chords: [[0, 2, 4], [1, 3, 5], [-1, 1, 3], [0, 2, 4]],
      pad: { v: 0.015, type: "triangle", lp: 1000 },
      motif: [[2, 4], [3, 4], [4, 8], [3, 2], [2, 2], [1, 4], [2, 8], [null, 4], [4, 2], [5, 2], [4, 4], [2, 4], [1, 4], [0, 12]],
      lead: { inst: "pluck", oct: 1, v: 0.22, bend: true, opts: { bright: 0.7, decay: 0.998, dur: 3.5 } },
      counter: { inst: "flute", oct: 0, v: 0.065, density: 0.35, steps: 4, glide: true, opts: { dur: 2, breath: 0.8, edge: 0.03 } },
      ost: { inst: "pluck", oct: 0, v: 0.12, pattern: [0, 1, 2, 1, 3, 1, 2, 1], opts: { bright: 0.6, decay: 0.996, dur: 2 } },
      perc: { city: { block: "x.......x.......", gong: "x..............." }, puzzle: { block: "x..............." },
              challenge: { block: "x...x...x...x.x.", frame: "x.......x......." } }, pv: 0.2, percEvery: { gong: 8 },
      stinger: { inst: "pluck", oct: 1, opts: { bright: 0.8, decay: 0.998, dur: 3 }, perc: "gong" },
      sfx: { inst: "pluck", oct: 2, v: 0.08, opts: { bright: 0.8, decay: 0.995, dur: 0.8, wet: 0.3 } },
    },
    // Polynesian — F hexatonic: himene-style choir pads, nose flute, log-drum ostinato, pahu, ocean
    moana: {
      root: 53, scale: S.hexa, bpm: 76, bed: "ocean",
      drones: [{ n: -12, v: 0.03, type: "triangle", lp: 300 }],
      chords: [[0, 2, 4], [3, 5, 7], [1, 4, 6], [0, 2, 4]],
      pad: { v: 0.022, type: "sawtooth", lp: 900, vowel: 650 },
      motif: [[2, 4], [2, 4], [3, 4], [4, 4], [5, 8], [4, 4], [2, 4], [3, 4], [1, 4], [0, 8], [null, 8]],
      lead: { inst: "flute", oct: 1, v: 0.07, opts: { breath: 0.7, edge: 0.05 } },
      counter: { inst: "horn", oct: -1, v: 0.035, density: 0.4, steps: 16, leap: [0], opts: { dur: 3 } },
      ost: { inst: "wood", oct: 0, v: 0.13, pattern: [0, null, 1, 2, null, 1, 2, null], opts: { dur: 0.4 } },
      perc: { city: { pahu: "x.......x.......", log: "..x.x..x..x.x.x." }, puzzle: { pahu: "x..............." },
              challenge: { pahu: "x..x..x.x..x..x.", log: "x.x.xx.x.x.xx.x." } }, pv: 0.2,
      stinger: { inst: "horn", oct: 0, opts: { dur: 1.6, attack: 0.2 }, perc: "pahu" },
      sfx: { inst: "wood", oct: 0, v: 0.12, opts: { dur: 0.3, wet: 0.25 } },
    },
    // Greek finale — D Dorian: lyre melody, aulos counter-line, choir, bells
    elpis: {
      root: 50, scale: S.dorian, bpm: 66, bed: "space",
      drones: [{ n: -12, v: 0.04, lp: 400 }, { n: -5, v: 0.02, lp: 500 }],
      chords: [[0, 2, 4], [3, 5, 7], [-2, 0, 2], [4, 6, 8]],
      pad: { v: 0.024, type: "sawtooth", lp: 1000, vowel: 800 },
      motif: [[0, 4], [4, 4], [3, 2], [2, 2], [3, 4], [4, 8], [null, 4], [6, 4], [5, 2], [4, 2], [3, 4], [2, 4], [0, 12]],
      lead: { inst: "pluck", oct: 1, v: 0.2, opts: { bright: 0.55, decay: 0.997, dur: 2.8 } },
      counter: { inst: "reed", oct: 0, v: 0.045, density: 0.3, steps: 4, glide: true, opts: { dur: 2 } },
      ost: { inst: "pluck", oct: 0, v: 0.11, pattern: [0, 2, 1, 2, 0, 2, 1, 2], opts: { bright: 0.5, decay: 0.996, dur: 2 } },
      perc: { city: { frame: "x.......x.....x." }, puzzle: { frame: "x..............." }, challenge: { frame: "x..x..x.x..x..x.", pulse: "x.......x......." } }, pv: 0.16,
      stinger: { inst: "pluck", oct: 1, opts: { bright: 0.6, decay: 0.998, dur: 3 } },
      sfx: { inst: "pluck", oct: 1, v: 0.1, opts: { bright: 0.55, decay: 0.993, dur: 0.8, wet: 0.35 } },
    },
  };

  /* ---------------- sequencer ---------------- */
  function noteOf(th, deg, oct = 0) {
    const L = th.scale.length, o = Math.floor(deg / L), i = ((deg % L) + L) % L;
    return th.root + 12 * (o + oct) + th.scale[i];
  }
  /** Motif variations: 0 original · 1 lifted two steps (cadence kept) · 2 ornamented turns · 3 answer (second half inverted). */
  function variant(m, k) {
    const notes = m.filter((x) => x[0] != null);
    const first = notes.length ? notes[0][0] : 0, lastIdx = m.length - 1;
    switch (k % 4) {
      case 1: return m.map(([d, l], i) => [d == null || i === lastIdx ? d : d + 2, l]);
      case 2: return m.flatMap(([d, l]) => (d != null && l >= 8 ? [[d, l - 4], [d + 1, 2], [d, 2]] : [[d, l]]));
      case 3: { const h = Math.floor(m.length / 2); return m.map(([d, l], i) => [d == null || i < h || i === lastIdx ? d : Math.max(-3, 2 * first - d), l]); }
      default: return m;
    }
  }
  function scheduleMotif(inst, t0, spb, m, voice, k = 1, octShift = 0) {
    const th = inst.th; let t = t0, prev = null;
    for (const [d, len] of m) {
      if (d != null) {
        const o = Object.assign({}, voice.opts);
        if (voice.inst === "flute" || voice.inst === "reed" || voice.inst === "horn") o.dur = Math.max(0.2, len * spb * 0.85);
        if (voice.glide && prev != null && prev !== d && R() < 0.45) o.from = mtof(noteOf(th, prev, voice.oct + octShift));
        if (voice.bend && R() < 0.3) o.bend = 1;
        I[voice.inst](inst.bus, t, mtof(noteOf(th, d, voice.oct + octShift)), voice.v * k, o);
        prev = d;
      }
      t += len * spb;
    }
  }
  function startTheme(id, phase) {
    const th = THEMES[id] || THEMES.cosmos, t = ac.currentTime + 0.05;
    const mk = (dest) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(dest); return g; };
    const bus = { dry: mk(master), wet: mk(revIn) };
    const inst = { id, th, bus, phase, stops: [], step: 0, next: t + 0.2, deg: 0, varK: 0, timer: null };
    th.drones.forEach((d) => inst.stops.push(...drone(bus, t, d, th.root)));
    if (th.bed) inst.stops.push(...bed(bus, th.bed, t, th.bedGain || 1));
    inst.timer = setInterval(() => schedule(inst), 90);
    return inst;
  }
  function stopTheme(inst, fade = 2.5) {
    if (!inst) return;
    clearInterval(inst.timer);
    const t = ac.currentTime;
    [inst.bus.dry, inst.bus.wet].forEach((g) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + fade); });
    setTimeout(() => {
      inst.stops.forEach((s) => { try { s.stop(); } catch (e) { /* already stopped */ } });
      try { inst.bus.dry.disconnect(); inst.bus.wet.disconnect(); } catch (e) { /* already disconnected */ }
    }, (fade + 8) * 1000);
  }
  function tensionChord(th, bar) {
    const c = th.chords[0];
    return [c, c.map((d) => d + 1), c, c.map((d) => d - 1)][bar % 4];
  }
  function schedule(inst) {
    const th = inst.th, ph = inst.phase;
    const bpm = ph === "challenge" ? th.bpm * 1.12 : ph === "puzzle" ? th.bpm * 0.95 : ph === "story" ? th.bpm * 0.8 : th.bpm;
    const spb = 60 / bpm / 4; // seconds per 16th
    // never fall far behind (e.g. after the tab was suspended): resync instead of bursting notes
    if (inst.next < ac.currentTime - 0.5) inst.next = ac.currentTime + 0.05;
    while (inst.next < ac.currentTime + 0.35) {
      const t = inst.next, s = inst.step, bar = Math.floor(s / 16), pos = s % 16, cyc = bar % 8;
      const chord = ph === "challenge" ? tensionChord(th, bar) : th.chords[Math.floor(bar / 2) % th.chords.length];
      const city = ph === "city" || ph === "map", story = ph === "story";
      // pads: every 2 bars (every bar in challenge)
      if (th.pad && pos === 0 && (ph === "challenge" || bar % 2 === 0)) {
        const bars = ph === "challenge" ? 1 : 2;
        I.pad(inst.bus, t, chord.map((d) => mtof(noteOf(th, d, -1))), th.pad.v * (ph === "puzzle" ? 0.7 : story ? 1.15 : 1), { dur: spb * 16 * bars, type: th.pad.type, lp: th.pad.lp, vowel: th.pad.vowel, attack: ph === "challenge" ? 0.6 : story ? 3.5 : 2.5 });
      }
      // tanpura: Pa Sa' Sa' Sa every 4 beats
      if (th.tanpura && pos % 4 === 0) {
        const seq = [-5, 0, 0, -12], k = (s / 4) % 4;
        I.pluck(inst.bus, t, mtof(th.root + seq[k]), 0.1, { bright: 0.9, decay: 0.9985, dur: 4, lp: 5000, wet: 0.5 });
      }
      // motif: statement + variations in city; rare fragment in puzzle; low and insistent in challenge
      if (pos === 0) {
        if (city && (cyc === 0 || cyc === 4)) scheduleMotif(inst, t, spb, variant(th.motif, cyc === 0 ? 0 : 1 + (inst.varK++ % 3)), th.lead);
        else if (ph === "puzzle" && bar % 16 === 8) scheduleMotif(inst, t, spb, th.motif.slice(0, Math.ceil(th.motif.length / 2)), th.lead, 0.6);
        else if (story && cyc === 0) scheduleMotif(inst, t, spb, th.motif, th.lead, 0.7);
        else if (story && cyc === 4) scheduleMotif(inst, t, spb, variant(th.motif, 3), th.lead, 0.5, -1);
        else if (ph === "challenge" && bar % 4 === 0) scheduleMotif(inst, t, spb, variant(th.motif, bar % 8 === 0 ? 0 : 3), th.lead, 0.85, -1);
      }
      // ostinato: fills gaps in city, steady pulse in puzzle, 16ths in challenge
      const ostOn = ph === "puzzle" || ph === "challenge" || (city && (cyc === 2 || cyc === 3 || cyc === 6 || cyc === 7));
      const ostStep = ph === "challenge" ? 1 : 2;
      if (th.ost && ostOn && pos % ostStep === 0) {
        const idx = th.ost.pattern[(pos / ostStep) % th.ost.pattern.length];
        if (idx != null) {
          const d = chord[idx % 3] + Math.floor(idx / 3) * th.scale.length;
          I[th.ost.inst](inst.bus, t, mtof(noteOf(th, d, th.ost.oct)), th.ost.v * (city ? 0.8 : 1) * (ph === "challenge" ? 0.85 : 1), th.ost.opts);
        }
      }
      // counter-melody: random walk, mostly in city phrases between motif statements
      const C = th.counter;
      if (C && pos % C.steps === 0 && ph !== "challenge") {
        const dens = city ? (cyc % 4 >= 2 ? C.density : C.density * 0.3) : story ? C.density * 0.2 : C.density * 0.35;
        if (R() < dens) {
          let d = C.leap ? pick(C.leap) : inst.deg + pick([-2, -1, -1, 1, 1, 2, 0, 3, -3]);
          if (d > 7) d -= 3;
          if (d < -3) d += 3;
          const o = Object.assign({}, C.opts);
          if (C.glide && R() < 0.35) o.from = mtof(noteOf(th, inst.deg, C.oct));
          inst.deg = d;
          I[C.inst](inst.bus, t, mtof(noteOf(th, d, C.oct)), C.v, o);
        }
      }
      // percussion (none while a story is told)
      const pats = (!story && th.perc && th.perc[city ? "city" : ph]) || {};
      for (const [name, pat] of Object.entries(pats)) {
        if (pat[pos] !== "x") continue;
        const every = th.percEvery && th.percEvery[name];
        if (every && bar % every !== 0) continue;
        P[name](inst.bus, t, th.pv * (0.75 + R() * 0.25) * (ph === "puzzle" ? 0.7 : 1));
      }
      if (th.birds && pos === 0 && R() < (ph === "puzzle" ? 0.12 : 0.3)) bird(inst.bus, t + R() * 2);
      inst.step++; inst.next += spb;
    }
  }
  function bird(bus, t) {
    const n = 2 + Math.floor(R() * 4), base = 2200 + R() * 1600;
    for (let i = 0; i < n; i++) {
      const tt = t + i * 0.13, g = ac.createGain(); env(g, tt, 0.01, 0.025, 0.03, 0.05);
      const o = osc("sine", base, tt, tt + 0.15); o.frequency.exponentialRampToValueAtTime(base * (1.2 + R() * 0.3), tt + 0.08);
      o.connect(g); out(bus, g, 0.6);
    }
  }

  function apply() {
    if (!unlocked || !ac) return;
    if (!enabled || !want.id) { if (cur) { stopTheme(cur); cur = null; } return; }
    if (cur && cur.id === want.id) { cur.phase = want.phase; return; } // same realm: re-arrange without restarting
    stopTheme(cur); cur = startTheme(want.id, want.phase);
  }

  const PHASES = ["map", "city", "puzzle", "challenge", "story"];
  window.MusicLight = {
    ctx,
    themes: Object.keys(THEMES),
    phases: PHASES,
    /** Select the realm theme and the game phase (map | city | puzzle | challenge | story). */
    setScene(id, phase = "city") { want = { id: THEMES[id] ? id : "cosmos", phase: PHASES.includes(phase) ? phase : "city" }; apply(); },
    /** Legacy alias: focus=true → puzzle phase. */
    setTheme(id, focus = false) { this.setScene(id, focus ? "puzzle" : id === "cosmos" ? "map" : "city"); },
    unlock() {
      if (!ctx()) return;
      if (ac.state === "suspended") ac.resume();
      if (!unlocked) { unlocked = true; apply(); }
    },
    setEnabled(on) {
      enabled = !!on;
      if (ac) { const t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(enabled ? volume : 0, t, 0.4); }
      apply();
    },
    setVolume(v) { volume = v; if (ac && enabled) master.gain.setTargetAtTime(v, ac.currentTime, 0.2); },
    setSfxEnabled(on) { sfxOn = !!on; },
    /** Victory flourish in the realm's own voice: a rising run on its signature instrument plus its signature drum. */
    stinger() {
      if (!ac || !unlocked || !enabled) return;
      const th = (cur && cur.th) || THEMES.cosmos, t = ac.currentTime + 0.05, st = th.stinger;
      const bus = { dry: master, wet: revIn };
      [0, 2, 4, 7].forEach((d, i) => {
        const o = Object.assign({}, st.opts);
        if (i === 3) o.dur = (o.dur || 1) * 2.5;
        I[st.inst](bus, t + i * 0.14, mtof(noteOf(th, d, st.oct)), th.lead.v * 1.1, o);
      });
      I.bell(bus, t + 0.56, mtof(noteOf(th, 7, 1)), 0.04, { dur: 4 });
      if (st.perc) P[st.perc](bus, t, th.pv * 1.2);
      I.pad(bus, t, [0, 2, 4].map((d) => mtof(noteOf(th, d, 0))), 0.035, { dur: 3, attack: 0.4, type: "triangle", lp: 2000 });
    },
    /** Interface sounds in the realm's timbre and key: kind = tick | select | open | solve. Independent of the music switch. */
    sfx(kind = "tick", p = 1) {
      if (!sfxOn || !ctx() || !unlocked) return;
      const th = (cur && cur.th) || THEMES[want.id] || THEMES.cosmos, sx = th.sfx, t = ac.currentTime + 0.01;
      const deg = kind === "open" ? 0 : kind === "select" ? 4 : pick([0, 2, 4]) + (p < 0.9 ? -1 : 0);
      I[sx.inst](sfxBus, t, mtof(noteOf(th, deg, sx.oct)), sx.v * (kind === "open" ? 1.2 : 1), sx.opts);
      if (kind === "open") I[sx.inst](sfxBus, t + 0.12, mtof(noteOf(th, 4, sx.oct)), sx.v, sx.opts);
      if (kind === "solve") [2, 4, 7].forEach((d, i) => I[sx.inst](sfxBus, t + 0.1 * (i + 1), mtof(noteOf(th, d, sx.oct)), sx.v, sx.opts));
    },
    get playing() { return cur ? cur.id : null; },
    get phase() { return cur ? cur.phase : null; },
  };
  // level metering hook for automated tests only (enabled with ?debug in the URL)
  if (/[?&]debug\b/.test(location.search)) window.MusicLight._master = () => master;
  document.addEventListener("visibilitychange", () => { if (!ac || !unlocked) return; if (document.hidden) ac.suspend(); else ac.resume(); });
})();
