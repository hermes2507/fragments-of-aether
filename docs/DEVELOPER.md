# Pharmakon: Developer Guide

How the game is put together, how to extend it, and what is still pending.

- [Running](#running)
- [File map](#file-map)
- [Architecture](#architecture)
- [Content: realms and levels](#content-realms-and-levels-jsdatajs)
- [Puzzle engines](#puzzle-engines-jspuzzlesjs)
- [App flow and save data](#app-flow-and-save-data-jsappjs)
- [Music: two engines](#music-two-engines-jsmusicjs)
- [Duality: the two faces and quantum pairs](#duality-the-two-faces-and-quantum-pairs-jsdualityjs)
- [Images and licensing](#images-and-licensing)
- [Testing](#testing)
- [Pending](#pending)

---

## Running

Plain HTML/CSS/JS with no build step and no runtime dependencies. Fonts are self-hosted in `assets/fonts/` (SIL OFL), so the game works fully offline.

```sh
python3 -m http.server 8000      # then open http://127.0.0.1:8000/
```

Opening `index.html` directly (`file://`) also works, because every script is a classic `<script>`, not an ES module.

## File map

| Path | Purpose |
|---|---|
| `index.html` | All screens as `<section class="screen">`, the modal, the toast and the music toggle. Loads the scripts in dependency order. |
| `css/fonts.css` | `@font-face` rules for the self-hosted Cinzel and Cormorant Garamond fonts. |
| `css/style.css` | Visual identity: design tokens on `:root`, per-realm accent through `--realm` / `--realm2`, the responsive breakpoint at 900px. |
| `js/data-light.js` | The bright face: `PUZZLE_TYPES` (shared) and `POLES.light` = `{ PROLOGUE, EPILOGUE, REALMS }` (the sky myths). |
| `js/data-dark.js` | The dark face: `POLES.dark` = `{ PROLOGUE, EPILOGUE, REALMS }` (the hungers). |
| `js/data.js` | The whole jar: `FACES`, `KYBALION`, the game's `PROLOGUE`, the both-faces ending `WHOLE`, and one polarity page appended to every cabinet's intro (plus `twinName`). |
| `js/credits.js` | `window.CREDITS` (images) and `window.MUSIC_CREDITS` (tracks), generated from `assets/credits.json`. |
| `js/music-light.js` | `window.MusicLight`, the bright face's live generative synth. |
| `js/music-dark.js` | `window.MusicDark`, the dark face's broken-tape engine (CC recordings broken live). |
| `js/music.js` | `window.Music`, one API over both engines; `setPole()` hands the score over. |
| `js/puzzles.js` | `window.Puzzles`, the puzzle engines, the factory and the par calculator. |
| `js/duality.js`, `css/duality.css` | `window.Duality`: the toggle, the turning veil, the quantum pairs and their shared scrambles. |
| `js/app.js` | Screens, both faces (`setPole`, `turn`), campaign flow, atlas/wheel and cabinet charts, save data, sound effects (`window.Sound`), starfield. |
| `assets/img/*.jpg` | 54 puzzle images (27 per face), 1000×1000, named `<cabinet>-<slug>.jpg`. |
| `assets/music/*.mp3` | 8 dark-face tracks at 96 kbps, about 1–2 minutes each. |
| `assets/credits.json` | Licence metadata for every image (with its `pole`) and track (source of truth for credits). |
| `pharmakon/index.html` | Redirect from the first Pharmakon's address to `../index.html?pole=dark`. |
| `assets/fonts/` | woff2 font files plus `OFL.txt` (their licence). |
| `tests/run.mjs` | End-to-end test suite (headless Chrome over the DevTools protocol, no npm dependencies). |

## Architecture

The scripts load in this order and talk only through globals:

```
data-light.js → data-dark.js → data.js → credits.js → music-light.js → music-dark.js → music.js → puzzles.js → duality.js → app.js
POLES.light     POLES.dark      PROLOGUE…   CREDITS       MusicLight        MusicDark        Music      Puzzles       Duality       (init on DOMContentLoaded)
```

- **Two faces, one app.** `setPole("light"|"dark")` in app.js swaps the `REALMS` the app reads (also exposed as `window.REALMS`), sets `<html data-pole>` (palette in CSS, `.pl`/`.pd` text in HTML), hands the score to that face's engine and saves the pole. `turn()` does this under the veil and then `land()`s on the same place (`whereAmI()`: title, atlas, codex, credits, cabinet chart, or seal briefing) on the other face.

- **One screen at a time.** `show(name)` toggles `.active` on a `<section>`, sets `body[data-screen]` and calls `Music.setScene(theme, musicPhase(name))`.
- **Realm theming.** `setRealmTheme(realm|null)` sets the CSS accent variables and the current music theme. Pass `null` for the neutral look (menus, atlas, credits): theme `cosmos` on the bright face, `apothecary` on the dark.
- **Engines are DOM-agnostic.** The app gives an engine a host element, an image URL, params and callbacks, and the engine owns everything inside the host.

## Content: cabinets and levels (`js/data-light.js`, `js/data-dark.js`)

Both faces use the same format. Seal *k* of cabinet *i* must have the same `type` and `params` on both faces (the test suite checks this), and the realm `id`s must be unique across faces (they are also save keys and music theme ids).

```js
{
  id: "kemet",                // also the music theme id and the image prefix
  name, subtitle, culture,     // shown on the atlas and realm screens
  color, accent,               // CSS --realm / --realm2
  glyph: "sun",                // key into GLYPHS in app.js: sun | tree | pyramid | lotus | moon | star | jar
  finale: true,                // optional; the finale sits in the centre of the atlas
  epigraph,                    // one line at the top of the realm chart
  intro: [page, page],         // short story pages on first entry
  outro,                       // one story card on completion
  levels: [{
    id: "kemet-1", title, type, img,   // img = file name in assets/img without .jpg
    params: { ... },                   // per type, see below
    flavor: { text, by },              // card-style quote in the briefing; hints at the myth, never explains it
    myth,                              // plain telling, revealed on the victory modal and then on the realm chart
    chronicle,                         // facts about the real image, folded under "About this image"
  }]
}
```

**Voice and pacing.** Lore is unfolded slowly and masked, the way flavor text works on collectible
cards. Before a seal the player sees only an in-world quote with an attribution: a god, a squirrel,
a fisherman, "a court astronomer, probably". The plain myth appears only after the seal is broken, and
the realm chart gathers those lines into "The tale, as recovered", with unbroken seals still showing
`· · · sealed · · ·`. Facts about the real photograph or painting stay folded away until asked for.
The tone is quiet and a little wry, fond of small concrete things, and tells the myth sideways first.
Keep flavor quotes under about 30 words, and attribute them to in-world voices, never to real authors or books.

### Params by puzzle type

| `type` | Params | Difficulty knob |
|---|---|---|
| `slide` | `n`, `scramble` (random gap moves) | grid size |
| `swap` | `n` | grid size |
| `swapturn` | `n` | grid size |
| `turn` | `n` | grid size |
| `shift` | `n`, `scramble` (random row/col shifts) | both |
| `flip` | `n`, `scramble` (number of random presses) | presses, since more presses means a longer solution |
| `whirl` | `n`, `scramble` (random pivot turns) | both |
| `rings` | `layers`, `steps` (positions per turn, e.g. 8 or 12), `linked`, `scramble` | `linked` is the big jump |
| `ziggurat` | `layers`, `linked`, `scramble` (steps fixed at 4) | same as rings |

Every scramble is built from legal moves (or, for swap, from a permutation, and every permutation can be reached by swaps), so **every generated puzzle can be solved**.

### Adding content

- **A level:** add an object to a realm's `levels`, then add the image (see [Images](#images-and-licensing)).
- **A realm:** add a realm object. Its `id` should match a music theme in `THEMES` (otherwise it falls back to `cosmos`) and its `glyph` should match a key in `GLYPHS`. The atlas places every non-finale realm on the ring automatically.
- **A puzzle type:** add an engine class in `puzzles.js`, a case in `Puzzles.create`, an entry in `PUZZLE_TYPES`, a par rule in `Puzzles.par`, and add the type to `Puzzles.hasDirection` if it supports clockwise and counter-clockwise turns.

## Puzzle engines (`js/puzzles.js`)

### Public API

```js
const game = Puzzles.create(type, hostEl, imgUrl, params, {
  onMove(moves) {},     // after every counted move
  onSolve(moves) {},    // once, about 650 ms after the solved state is reached
});
game.par                // target moves, computed from THIS scramble (see below)
game.optimal            // exact minimum moves, where it can be computed
game.dirCCW = true;     // direction toggle for touch users (turn / whirl / rings / ziggurat)
game.isSolved();        // boolean
game.destroy();         // removes listeners and DOM, cancels animation frames
Puzzles.par(game);      // same as game.par; stars: <= par → 3, <= 2×par → 2, else 1
Puzzles.keyHelp(type);  // one-line keyboard instructions shown in the sidebar
Puzzles.hasDirection(type);
```

### Class hierarchy and state

| Class | Base | State | Solved when |
|---|---|---|---|
| `Base` | – | `moves`, `solved`, `dirCCW`, `par`; global keydown handler that delegates to `onKey(e)` | – |
| `Grid` | Base | `n`, `tiles[home]` (outer element positioned in percent, image on an inner `.face`), keyboard `cur` and `.kcursor` | – |
| `Slide` | Grid | `arr[pos] = home`; the gap is home `N-1` | `arr[i] === i` |
| `Swap` | Grid | `arr`, `rot[home]` (only used by `swapturn`), `sel` | identity and all `rot` are 0 |
| `Turn` | Grid | `rot[pos]`, `ang[pos]` (unwrapped angle, so animations never spin backwards) | all `rot` are 0 |
| `Shift` | Grid | `arr`; drag preview with wrap ghosts | identity |
| `Flip` | Grid | `st[pos]` ∈ {0,1} | all 0 |
| `Whirl` | Grid | `arr`; the keyboard cursor moves over the (n−1)² pivots | identity |
| `Rings` | Base | `off[ring]` (mod `steps`), `target` / `disp` (unwrapped, used for animation), keyboard `kRing`. Drawn on a canvas, using `square` for the ziggurat | all `off` are 0 |

Conventions:
- Each player action calls `move()` and then `checkWin()`.
- `checkWin()` adds `.solved` to the host, which hides the pivots, arrows and cursor and makes the frame glow.
- A right-click or Shift+click reverses the direction wherever direction matters.
- **Rotation is applied to the inner `.face`**, never to the clickable tile. This fixed a bug where clicks were missed while a tile was still rotating.
- Locked shards (already home with no rotation) deliberately ignore selection in swap and swapturn.

### Par: computed per scramble

| Type | Optimum | Par |
|---|---|---|
| swap | exact: N − (number of cycles in the permutation) | ⌈1.25 × optimum⌉ |
| swapturn | exact: swaps + clockwise quarter-turns | ⌈1.3 × optimum⌉ |
| turn | exact: Σ min(r, 4−r) | ⌈1.15 × clockwise-only turns⌉ |
| flip | exact: GF(2) elimination plus a search over the null space (`Flip.minPresses`) | 2 × optimum |
| rings / ziggurat | exact: unlinked Σ min(o, S−o); linked: the turns needed are unique mod S | ⌈1.3× (unlinked) or 1.8× (linked) the optimum⌉ + 1 |
| slide | lower bound: Manhattan distance (multi-tile slides count as one move) | max(N, 2 × Manhattan) |
| shift / whirl | upper bound: the scramble length | 1.6× / 2× the scramble length |

The test suite checks that every exact optimum is achievable and actually solves the puzzle. The slack factors are design choices; playtesting may still adjust them.

### Keyboard controls

Keys are listened for globally while the play screen is active and no modal is open. The cursor only shows after the first key press.

| Type | Keys |
|---|---|
| slide | Arrows slide a stone into the gap · Shift+arrows move the cursor · Enter slides from the cursor |
| swap / swapturn | Arrows move · Enter picks or swaps · Esc cancels · R turns (swapturn) |
| turn / flip | Arrows move · Enter acts · Shift+Enter turns back |
| shift | Arrows move · Shift+arrows shift the row or column |
| whirl | Arrows choose a pivot · Enter whirls · Shift+Enter whirls back |
| rings / ziggurat | Up/Down choose a ring · Left/Right turn it |

## App flow and save data (`js/app.js`)

```
Title ─► Prologue (first time) ─► Atlas ─► Realm intro (first time) ─► Realm chart
                                    ▲                                     │
                                    │                       Briefing modal ◄┘
                                    │                             │
                         Realm outro ◄── Victory modal ◄── Play ◄─┘
                                    (finale ► Epilogue ► Credits)
```

Each face's finale leads to that face's epilogue; when both faces are complete, the `WHOLE` ending follows before the credits.

**Unlocking** (per face)
- `realmUnlocked(i)` is true when the previous cabinet on this face is complete or Explorer mode is on.
- `levelUnlocked(ri, li)` is true when the previous seal is done, or when the seal's quantum twin is broken on the other face.
- `realmOpen(i)` also lets you enter a cabinet that holds such an unsealed twin.

**Save data** (`localStorage["pharmakon-v2"]`, every access wrapped in try/catch). On first run, results and settings from the two old games' saves (`vessel-of-skies-v1`, `pharmakon-v1`) are merged in once.

```js
{
  levels: { "kemet-1": { stars, moves, time }, "vine-1": { … } },   // best result per seal, both faces
  sound: true, music: true, musicVol: 0.6,
  unlockAll: false, seenPrologue: false,
  seenIntro: { kemet: true, vine: true },
  pole: "light",                                                    // the face you left the jar on
}
```

`?pole=dark` (or `light`) in the URL opens that face and is then removed from the address.

| Function | Role |
|---|---|
| `renderTitle()` | Title menu; hides Continue when there is no progress |
| `story(pages, {kicker,title,glyph,done})` | Paged narrative card, used for the prologue, realm intros and outros, and the epilogue |
| `renderAtlas()` | SVG astrolabe: realm nodes, voyage routes, and the central vessel that fills with collected shards |
| `enterRealm(i)` / `renderRealm(i)` | Intro the first time, then the voyage chart (vertical layout under 700px) |
| `brief(ri, li)` | Briefing modal |
| `play(ri, li)` | Builds the engine, the HUD, the timer, the peek and the direction toggle |
| `win(ri, li, moves)` | Saves the best result, plays the music stinger and shows the victory modal and next step |
| `renderCodex()` / `showCredits(fromEnd)` | How-to and settings screen / image credits screen |
| `starfield()` | Background canvas; static when `prefers-reduced-motion` is set |

## Music: two engines (`js/music.js`)

`js/music.js` exposes one `Music` with the API below over two engines, and `Music.setPole(p)` hands the score over: the leaving engine is disabled (the synth stops its sequencer; the tape engine fades its voice out), and the arriving one is enabled in the app's next `setScene`. `unlock()` wakes both on the first gesture. The dark engine (`js/music-dark.js`, the broken tape) is documented in its header and in the README; the rest of this section describes the bright face's live synth (`js/music-light.js`).

The bright face's music is generated live with the Web Audio API. There are no audio files, so there are no licensing issues and the music doesn't repeat.

**Reference.** The YouTube reference is from the original game's soundtrack. Its structure is one **World Map** theme, plus a **City** cue and a **Puzzle** cue for each world region, plus a special **"Trickster's Challenge"** puzzle cue. The audio itself couldn't be listened to, so the engine reproduces that *structure* with completely original music.

### Phases

| Phase | Game screens | Arrangement |
|---|---|---|
| `map` | Title, Atlas, Codex, Credits | cosmos theme: bells, pads, space hum |
| `city` | Realm chart | the realm's **motif** plus three variations, counter-melody, full percussion, background sounds |
| `puzzle` | Solving an ordinary seal | steady 8th-note ostinato at 95% tempo, softer pads, sparse percussion, a motif fragment every 16 bars |
| `challenge` | The **last seal of each realm** (marked "Trial") and every finale seal | 112% tempo, 16th-note ostinato, tense neighbouring chords, motif an octave lower, driving percussion |
| `story` | Prologue, realm intros and outros, epilogue | 80% tempo, long soft pads over the drones, one quiet motif statement and a low answer, no ostinato or percussion |

On victory, `Music.stinger()` plays a rising run on the realm's signature instrument with its signature drum. Changing phase within the same realm re-arranges the music without restarting it; changing realm crossfades over about 3 s.

### Realm themes

| Theme | Mode | Motif voice | Ostinato | Percussion | Background |
|---|---|---|---|---|---|
| cosmos | D major pentatonic | FM bells | bells | (pulse in challenge) | space |
| kemet | D Hijaz | ney flute with glides | oud | darbuka (doum/tek) | river |
| norse | A Aeolian | willow flute | kantele | heartbeat drum; lur horn calls | wind |
| maya | E minor pentatonic | clay ocarina | tun marimba | log drum, rainstick, pahu | forest and birds |
| deva | C# Yaman | bansuri with meend | santoor-like pluck plus tanpura cycle | tabla (ge/na) | – |
| tian | G gong pentatonic | guzheng with bends | guzheng | woodblock, gong every 8 bars | soft wind |
| moana | F hexatonic | nose flute | log drums, choir pads | pahu, logs; conch | ocean |
| elpis | D Dorian | lyre | lyre, choir | frame drum | space |

### Theme format

```js
name: {
  root, scale, bpm, bed, bedGain, drones: [{ n, v, type, lp, bp }],
  chords: [[deg, deg, deg], ...],                  // every 2 bars; challenge uses chords[0] and its neighbours
  pad: { v, type, lp, vowel } | null,
  motif: [[deg | null, sixteenths], ...],          // the realm's tune; variant(m, k) gives 4 forms
  lead: { inst, oct, v, glide, bend, opts },       // plays the motif
  counter: { inst, oct, v, density, steps, leap, glide, opts },
  ost: { inst, oct, v, pattern: [chordToneIdx | null, ...], opts },
  perc: { city: {name: "x..."}, puzzle: {...}, challenge: {...} }, pv, percEvery,
  stinger: { inst, oct, opts, perc },              // victory flourish
  sfx: { inst, oct, v, opts },                     // interface clicks in this realm's timbre and key
  tanpura, birds,
}
```

### API

```js
Music.setScene(id, phase)          // phase: map | city | puzzle | challenge | story
Music.setTheme(id, focus)          // legacy alias
Music.unlock()                     // call from the first user gesture
Music.setEnabled(bool); Music.setVolume(0..1); Music.setSfxEnabled(bool)
Music.stinger()                    // realm victory flourish
Music.sfx(kind, p)                 // tick | select | open | solve, in the current realm's voice
Music.playing, Music.phase
```

**Sound effects** (`window.Sound` in app.js) go through `Music.sfx`, so clicks match the realm: oud plucks in Kemet, marimba in Xibalba, guzheng in Tianhe, and so on. They have their own bus and their own on/off setting, independent of the music switch.

### Measured levels

From `tests/run.mjs`, using an analyser on the master bus at volume 0.6: average loudness 0.021–0.060 and peak ≤ 0.31 across all 23 theme/phase combinations, with no NaNs and at most 3 ms of main-thread lag. A 6.5-minute soak test (32 theme switches) showed stable memory, about 22 MB of heap.

## Duality: the two faces and quantum pairs (`js/duality.js`)

The app owns the save and the screens; Duality owns the pair table, the shared seeds, the toggle and the veil. app.js tells it how to read the save (`Duality.useSave(fn)`) and what the toggle does (`Duality.onTurn(fn)`).

| Piece | How it works |
|---|---|
| Turning | The toggle (`#pole-toggle`) and the title's `#btn-turn` call app.js `turn()`. `Duality.veil(into, swap)` covers the screen from the toggle (eclipse into the dark, dawn into the light), runs `swap` while covered (setPole + land), then draws back. A second turn is accepted as soon as the veil starts to draw back. When `prefers-color-scheme` prefers the other face, the toggle gets `.beckons`. |
| Pairs | `PAIRS` in duality.js: seven `{light, dark, bond}` entries, each at the same realm and seal index (so same type and params). |
| Shared scramble | `Duality.measure(id)` returns a seed stored in `localStorage["duality-v1"]`, and `Duality.seeded(seed, fn)` swaps `Math.random` for mulberry32 while the engine is built. A seed is reused by the first measurement on the other side and renewed on the next measurement on a side that already used it. |
| Observe | `engine.setImage(src)` (Base: rewrites every `.face`; Rings: reloads the canvas image). It changes only the picture, never the state. |
| Collapse | `Duality.twinBroken(id)` reads the twin's result from the one save; `levelUnlocked` and `realmOpen` use it (`.way.crossopen`, `.node.bridged`). Victory on a pair seal offers *Turn to its twin*, which lands on the twin's briefing. |

## Images and licensing

All images come from Wikimedia Commons, and only **Public domain** or **CC0** files are accepted. NASA works are U.S. Government works; the artworks are long out of copyright. The fetch pipeline, a throwaway script used during development, did the following for each file:

1. Query `commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400`.
2. Reject the file unless `LicenseShortName` is `Public domain` or `CC0`.
3. Download the thumbnail, then crop it square with `sips` (keeping a chosen vertical focus point) and resize it to 1000×1000 at JPEG quality 82.
4. Write the title, author, licence, source URL and date to `assets/credits.json`, then regenerate `js/credits.js`.

To add an image by hand, put a square JPEG in `assets/img/`, add an entry to `assets/credits.json`, and regenerate `js/credits.js`:

```sh
python3 -c "import json;c=json.load(open('assets/credits.json'));d=lambda o:json.dumps(o,indent=1,ensure_ascii=False);open('js/credits.js','w').write('/* generated from assets/credits.json, see docs/DEVELOPER.md */\nwindow.CREDITS = '+d({x['id']:x for x in c if x['kind']=='image'})+';\nwindow.MUSIC_CREDITS = '+d([x for x in c if x['kind']=='music'])+';\n')"
```

## Testing

```sh
node tests/run.mjs                     # full run (~5 min); --quick for ~3 min; --shots DIR for screenshots
```

Requirements: Node ≥ 22 (it uses the built-in `WebSocket`) and Google Chrome. Override the browser path with `CHROME=/path/to/chrome`. The suite opens the game with `?debug`, which exposes `window.__vos` and `Music._master()`. Without that flag the hooks don't exist, and the suite checks this.

| Suite | Checks |
|---|---|
| engines | No puzzle starts solved; par is finite; every exact optimum (swap, swapturn, turn, rings, ziggurat) is achievable and solves the puzzle; the Mirror Veil solver matches brute force on random 3×3 boards |
| input | 8 rapid edge clicks on Turning Tiles all register (regression); the Tides drag shows a wrap ghost and commits; keyboard play works for all 9 types; keys are ignored while a modal is open |
| flow | On each face a fresh save seals 5 of the 6 outer cabinets; all 54 seals reach victory; the HUD par matches the engine's; each finale leads to its face's epilogue, and with both faces whole the jar's own ending follows; one save holds 54 results with 1–3 stars |
| music | Screen → (pole, theme, phase) mapping on both faces; turning hands the score from the synth to the tape (the synth falls silent); every track is credited CC and decodes; drug-class breakage (slowed vine, sped-up crushed coca); loudness, peak, NaN and lag limits per theme/phase; the tape glitches by itself and every glitch type runs cleanly; sfx with music off; stingers; no fallback over http |
| words | Both faces: epigraph, intro with polarity page, short flavor, myth, chronicle; prologue, `WHOLE` and the Kybalion passages; masked tale and folded chronicle |
| assets | Self-hosted fonts load; no external scripts or styles; 54 images at 1000×1000 with credits; every licence is PD or CC0; beta notice; help line; the credits list 54 images and every track; debug hooks are hidden without `?debug` |
| duality | Every seal's twin has the same type and params; 7 pairs at the same index; the toggle turns in place (same cabinet, other palette and words) and back; observe swaps only the picture; the dark twin inherits the scramble; the saved pole is restored; a broken twin unseals the other and bridges its cabinet; *Turn to its twin*; the pair count; migration of both old saves; the `/pharmakon/` redirect |
| screenshots | Keyboard cursor, rotated faces, veil, mobile layout |

Latest result: **137 passed, 0 failed** (`--quick`).

## Pending

Everything that was marked `TODO(pending)` is implemented, and `grep -rn "TODO(pending)" js` now returns nothing.

| Former item | Resolution |
|---|---|
| Polynesian theme stalled the test | Not reproducible: a 6.5-minute soak and the per-theme metering show it is stable. The cause was the old harness, which had no per-call timeout; the suite now times out every call. |
| Finale and Hindu music levels | Measured in every phase (see *Measured levels*). |
| Missed clicks on Turning Tiles | Rotation moved to an inner `.face`; covered by a regression test. |
| Par tuning | Par is now computed for each scramble from its exact optimum (or a tight bound). |
| Keyboard play | All 9 puzzle types support it, with hints shown in the sidebar. |
| Tides wrap preview | A ghost tile is drawn on the opposite edge during a drag. |
| Realm stingers and sfx | Each realm has its own stinger and sfx voice, in its own key. |
| Debug hooks | Exposed only with `?debug`. |
| Offline fonts | Self-hosted under the SIL OFL. |
| Music style | Structure follows the reference soundtrack (map / city / puzzle / challenge), plus a story cue for narration; the music itself is original. |

Remaining open questions need a human:
- **Listen and adjust the music.** Tempo, instruments and loudness were set by measurement, not by ear. Adjust them per realm in `THEMES` in `js/music-light.js` (bright face) and `js/music-dark.js` (dark face).
- **Playtest the par slack factors** (table above) if star ratings feel too strict or too generous.
