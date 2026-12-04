/* Pharmakon — one score, two poles.
   The light face plays the live generative synth (js/music-light.js: no recordings, a mode and instruments per realm).
   The dark face plays Creative Commons recordings broken live (js/music-dark.js: slowed, crushed, stuttered per hunger).
   Both engines keep their own API; this switcher exposes one `Music` and hands the score over when the jar turns.
   Only the active pole's engine makes sound; the other sleeps (its tape or sequencer stopped). */
(function () {
  "use strict";
  const E = { light: window.MusicLight, dark: window.MusicDark };
  let pole = "light", enabled = true;
  const act = () => E[pole];
  const idle = () => E[pole === "light" ? "dark" : "light"];

  window.Music = {
    /** Hand the score to the other pole's engine. The app then sets the scene in that pole's theme ids. */
    setPole(p) {
      if (!E[p] || p === pole) return;
      act().setEnabled(false);
      pole = p;
      act().setEnabled(enabled);
    },
    get pole() { return pole; },
    get engine() { return act(); },
    get themes() { return act().themes; },
    get phases() { return act().phases; },
    get tracks() { return E.dark.tracks; },
    get stats() { return E.dark.stats; },
    ctx() { return act().ctx(); },
    ready(id) { return E.dark.ready(id); },
    setScene(id, phase) { act().setScene(id, phase); },
    setTheme(id, focus) { act().setTheme(id, focus); },
    /** Browsers allow audio only after a gesture: wake both engines at once. */
    unlock() { E.light.unlock(); E.dark.unlock(); },
    setEnabled(on) { enabled = !!on; act().setEnabled(enabled); idle().setEnabled(false); },
    setVolume(v) { E.light.setVolume(v); E.dark.setVolume(v); },
    setSfxEnabled(on) { E.light.setSfxEnabled(on); E.dark.setSfxEnabled(on); },
    stinger() { act().stinger(); },
    sfx(kind, p) { act().sfx(kind, p); },
    get playing() { return act().playing; },
    get phase() { return act().phase; },
  };
  // level metering and glitch hooks for automated tests only (enabled with ?debug in the URL)
  if (/[?&]debug\b/.test(location.search)) {
    window.Music._master = () => act()._master();
    window.Music._glitch = (k) => E.dark._glitch(k);
    window.Music._voice = () => E.dark._voice();
  }
})();
