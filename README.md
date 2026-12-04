# Pharmakon

*One jar, two faces.* An original picture-puzzle game about the ambivalence of the things people take to feel
better. The Greeks had one word for medicine and poison: *pharmakon*. In this game the jar has a **bright face**,
with seven realms of sky-myth, Hope and the remedy, and a **dark face**, with seven cabinets of hunger, from the
oldest depressant to modern body-hacking. Each cabinet is the same place seen from its two poles.

> “Everything is Dual; everything has poles; everything has its pair of opposites; like and unlike are the same;
> opposites are identical in nature, but different in degree; extremes meet; all truths are but half-truths;
> all paradoxes may be reconciled.” *The Kybalion* (1908)

**Play:** <https://hermes2507.github.io/fragments-of-aether/>, or serve this folder locally (see below).

> **Status: beta.** Fully playable on both faces, from the prologue to the ending that needs both. It still needs
> two engines:
>
> - **A generative music engine** that can move between the faces. Today the bright face is synthesised live
>   (a fixed arrangement per realm and phase), and the dark face breaks fixed Creative Commons recordings live.
> - **A generative picture engine.** Every image is a public-domain photograph or artwork from Wikimedia Commons.

This game joins two earlier ones: *The Fragments of Aether* is now its bright face, and the first *Pharmakon* is
its dark face. The old `/pharmakon/` address redirects to the dark face, and old progress from either game is
merged into the new save the first time you open it.

## The two faces

The sun-and-moon button (above ♪), or *Turn to the dark/bright face* on the title, **turns the jar in place**. It
does not recolour the page. You stay on the same cabinet and the same seal, and see its other pole: other
pictures, other lore, other palette and other music. Turning into the dark is an eclipse; back into the light, a
dawn. If your system's colour scheme prefers the other face, the button slowly pulses.

On the bright face Elpis calls you *Wayfinder*; on the dark face, *Keeper*. It is the same person. Progress,
stars and settings are one save, and the jar is only whole when both faces are (54 seals).

| # | Bright face (realm) | Dark face (cabinet) | How the poles meet |
|---|---|---|---|
| 1 | Kemet: The River of Night | The Vine: The Green Hour (alcohol, absinthe) | beer as wages and medicine; red beer that put a raging goddess to sleep |
| 2 | Yggdrasil: The Ash and the Aurora | The Poppy: Milk of Sleep (opioids) | Odin's nine nights of pain for wisdom; the poppy's opposite bargain |
| 3 | Xibalba: The Road to the Underworld | The White Leaf: Seven Per Cent (stimulants) | Maya cacao, shared slowly; the same quickening, faster and alone |
| 4 | Kshira Sagara: The Churning of the Milk Ocean | The Smoke: Artificial Paradises (cannabinoids, tobacco) | the poison that rose before the nectar, held in Shiva's throat |
| 5 | Tianhe: The Silver River | The Visions: The Powers of Air (gases, psychedelics) | Chang'e's elixir and the emperors who died of living forever |
| 6 | Moananuiakea: Children of the Ocean Sky | The Elixir: The Biohacker's Cabinet (glands, blood) | Māui, the first body-hacker, crawling through the goddess of death |
| 7 | Elpis: The Jar Unsealed (finale) | Pharmakon: The Jar Reopened (finale) | the same clay, Hope and hunger under one lid |

Each cabinet's intro ends with a page that points to its other face. The prologue and the ending for both faces
together are written around two Hermetic principles from *The Kybalion*: **Polarity** (cure and hunger are one
thing in different degrees) and **Rhythm** (“the measure of the swing to the right, is the measure of the swing
to the left”).

**Quantum pairs (⚛).** Seven seals are entangled with the seal at the same place on the other face:

| Bright face | Dark face |
|---|---|
| The Weighing of the Heart | Nevermore |
| The Eight-Legged Steed | Confessions |
| The Black Road | The Other Man in the Room |
| The Ocean of Milk | The Club of the Hashish-Eaters |
| The Lady of the Moon | The Powers of Air |
| The Fire of Pele | The Blood Countess |
| What Remained | What Remained |

- **Shared measurement.** Whichever twin you play first fixes the scramble; the other inherits it.
- **Observation.** While you play, *⚛ Observe the twin* shows the other face's picture on the same board.
- **Collapse.** Breaking one twin unseals the other, even past a locked cabinet. When both are broken the
  pair is *resolved*, and the victory card shows both images and how the two stories rhyme.

**Voice and care.** The lore is unfolded slowly and masked: before a seal you see only an in-world quote, the
myth or the history is revealed after you break it, and the facts about each picture are folded under *About
this image*. The dark face is unflinching but never glamorous: it remembers people, it does not recommend
anything, and it describes no use of any substance. The Codex and the final screen include a help line
(SAMHSA, 1-800-662-4357 in the U.S.; findahelpline.com elsewhere).

## Puzzle types
Sliding Stones · Scattered Shards · Shards of Chaos (swap + turn) · Turning Tiles · Tides (row/column wrap) ·
Mirror Veil (flip-neighbours) · Whirlpool (2×2 pivots) · Orrery Rings (concentric, optionally linked) ·
Stepped Seal (square terraces).

Every puzzle is scrambled with legal moves, so it can always be solved. Stars are awarded against a par computed
for each scramble from its exact minimum solution (or a tight bound). Seal *n* of a cabinet has the same type and
parameters on both faces, so the difficulty curve matches. Full keyboard play for every type (hints beside the
board).

## Music: one score, two engines

The music changes engine when the jar turns, following the phase of the game: **map** (title, atlas or wheel,
codex), **city** (a cabinet chart), **puzzle**, **challenge** (the last seal of each cabinet and every finale
seal) and **story**.

- **Bright face: live synthesis** (`js/music-light.js`). Original music generated with the Web Audio API, no
  recordings. Each realm has its own mode, motif, instruments (ney and oud, kantele and lur, ocarina and marimba,
  bansuri and tanpura, guzheng and xiao, choir and nose flute, lyre and aulos), percussion and background sounds.
- **Dark face: broken tape** (`js/music-dark.js`). One Creative Commons track per cabinet by Kevin MacLeod
  (CC BY), broken live per drug class:

  | Cabinet | Track | How it breaks |
  |---|---|---|
  | menus / wheel | Peaceful Desolation | dusty shelf: crackle and slight wow |
  | Vine | Night on the Docks (Sax) | depressant: slowed, slurred wow, muffled, tape-stops |
  | Poppy | Isolated | opioid: very slow and dark, long echoes, nodding tape-stops |
  | White Leaf | Faster Does It | stimulant: sped up, bit-crushed, jittery stutters |
  | Smoke | Tea Roots | dub echo, dark filter, time stretches |
  | Visions | Psychedelic Crater | deep pitch bends, reversed slices |
  | Elixir | Ouroboros | digital: bit-crush, dropouts, clean stutters |
  | Pharmakon | Rites | a little of everything |

`js/music.js` exposes one `Music` and hands the score over when the jar turns; the sleeping engine is stopped,
not just muted. `fetch()` doesn't work on `file://` pages, so if you open `index.html` directly the dark tracks
play unbroken through a plain `<audio>` element. Serve the folder over HTTP to hear them broken.

## Images & licensing
All 54 images are **public domain** or **CC0**: NASA works (U.S. Government works), artworks and photographs whose
copyright has long expired, and photographs their authors gave to the public. They were sourced from Wikimedia
Commons, each licence checked through the Commons API metadata. Every track is CC BY (Kevin MacLeod), trimmed and
loudness-normalised (−21 LUFS) with ffmpeg and broken live; the credits screen says so, as CC BY requires. Full
attribution is in `assets/credits.json` and on the in-game credits screen. The Kybalion (1908) is in the public domain.

## Running and testing

```sh
python3 -m http.server 8000          # from this folder, then open http://127.0.0.1:8000/
node tests/run.mjs                   # full suite (Node ≥ 22 + Google Chrome); --quick for a shorter run
```

On every push to `main`, `.github/workflows/pages.yml` runs the suite and deploys the repository to GitHub Pages
only if it passes.

## Files
- `index.html`: screens and layout (text for one face only is marked `.pl` bright / `.pd` dark)
- `css/fonts.css`, `assets/fonts/`: self-hosted fonts (SIL OFL)
- `css/style.css`: the dark face's "apothecary noir" base, with the bright face's night-indigo layer on top
- `css/duality.css`: the toggle, the turning veil and the quantum-pair marks
- `js/data-light.js`, `js/data-dark.js`: each face's cabinets, lore and levels (`window.POLES`)
- `js/data.js`: what belongs to the whole jar: prologue, the ending for both faces, the Kybalion passages, the polarity pages
- `js/puzzles.js`: puzzle engines
- `js/music-light.js`, `js/music-dark.js`, `js/music.js`: the two score engines and the switch between them
- `js/duality.js`: turning the jar, the quantum pairs and their shared scrambles
- `js/app.js`: campaign flow, both faces, progress (localStorage), sound effects
- `js/credits.js`, `assets/credits.json`: image and music attribution
- `pharmakon/index.html`: redirect from the old address to the dark face
- `tests/run.mjs`: end-to-end suite

## Developer docs
See **[docs/DEVELOPER.md](docs/DEVELOPER.md)** for the architecture, data formats, engine and music APIs, the
par maths, the keyboard map, the test suite and the remaining open questions.
