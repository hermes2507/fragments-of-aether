# The Fragments of Aether

An original mythic picture-puzzle voyage, in the spirit of classic late-90s
picture-puzzle collections, with its own story, art direction and puzzle set.

**Play:** open `index.html` in any modern browser. No build step or server is needed.

> **Status: beta-testing.** The game is fully playable from prologue to epilogue, but
> balance, text and music are still being tuned. Feedback and bug reports are welcome.
>
> **Music, next steps.** The score is already synthesized live, but each realm still
> follows a fixed arrangement per phase. We're looking for a generative music engine
> that can harmonise the paths between realms and phases, so that moving across the
> atlas or from a story into a puzzle modulates smoothly instead of cross-fading. In
> the longer run, the aim is to make the score fully generative while keeping the CPU
> and memory cost low enough for phones.

> **Variation: [Pharmakon](pharmakon/README.md)** (beta). A dark take on the same engines: the jar of
> remedies that became hungers, with public-domain portraits of (in)famous addicts, antiheroes and dark
> fictional characters, and Creative Commons music broken live per drug class.
> Play it at <https://hermes2507.github.io/fragments-of-aether/pharmakon/>.

## Duality: light and dark

The light/dark switch (the sun-and-moon button above ♪, or *Cross into Pharmakon* on the title) doesn't
recolour the page. It crosses into the twin world. Aether is the light face of the jar and
[Pharmakon](pharmakon/README.md) is the dark one. Seal for seal, the two games share the same puzzle type and
parameters, so crossing keeps your place: title, atlas, the same realm chart, or the same seal's briefing.
An eclipse carries you into the dark and a dawn brings you back. When your system's colour scheme prefers the
other world, the button slowly pulses.

**Quantum pairs.** Seven seals (marked ⚛ and circled by a dashed orbit) are entangled with their twin:

| Light (Aether) | Dark (Pharmakon) |
|---|---|
| The Weighing of the Heart | Nevermore |
| The Eight-Legged Steed | Confessions |
| The Ocean of Milk | The Club of the Hashish-Eaters |
| The Black Road | The Other Man in the Room |
| The Lady of the Moon | The Powers of Air |
| The Fire of Pele | The Blood Countess |
| What Remained | What Remained |

- **Shared measurement.** Whichever twin you play first fixes the scramble, and the other twin inherits the same scramble.
- **Observation.** While you play an entangled seal, *⚛ Observe the twin* shows the other world's picture
  on the same board without changing its state.
- **Collapse.** Breaking one twin unseals the other across worlds, even if its realm is still locked there.
  When both are broken, the pair is *resolved*: the victory card shows both images and how the two stories rhyme.

Both games are served from one origin, so each can read the other's progress. Shared code lives in
`js/duality.js` and `css/duality.css`, copied verbatim into `pharmakon/`; the test suite checks that the copies match.

## The voyage
Elpis (Hope, the one light that stayed in the jar) guides the Wayfinder through
seven realms on the **Astrolabe Atlas**. Each realm is a campaign of sealed
shards, and each seal is a puzzle. The lore unfolds slowly: before a seal you get
only a short, card-style quote from someone in the myth, and the myth itself is
revealed one line per broken seal. The facts about each real image are folded
away under *About this image*.

| Realm | Culture | Seals |
|---|---|---|
| Kemet: The River of Night | Ancient Egyptian | 4 |
| Yggdrasil: The Ash and the Aurora | Norse | 4 |
| Xibalba: The Road to the Underworld | Maya | 4 |
| Kshira Sagara: The Churning of the Milk Ocean | Hindu | 4 |
| Tianhe: The Silver River | Chinese | 4 |
| Moananuiakea: Children of the Ocean Sky | Polynesian | 4 |
| Elpis: The Jar Unsealed (finale) | Ancient Greek | 3 |

Realms unlock in order, and seals unlock one after another. *Explorer mode* in the
Codex unlocks everything.

## Puzzle types
Sliding Stones · Scattered Shards · Shards of Chaos (swap + turn) · Turning Tiles ·
Tides (row/column wrap) · Mirror Veil (flip-neighbours) · Whirlpool (2×2 pivots) ·
Orrery Rings (concentric, optionally linked) · Stepped Seal (square terraces).

Every puzzle is scrambled with legal moves, so it can always be solved. Stars are
awarded against a par computed for each scramble from its exact minimum solution
(or a tight bound).

## Music
An original ambient score, generated live in the browser with the Web Audio API,
so there are no audio files and no licensing to worry about. It follows the
classic region-based soundtrack layout: a **world-map** theme, then a **city** cue
and a **puzzle** cue for each realm, plus a faster **challenge** cue for each realm's
final "Trial" seal, and a quiet **story** cue for the prologue, realm tales and
epilogue. Every realm has its own mode, composed motif, synthesized
instruments (ney and oud, kantele and lur, ocarina and marimba, bansuri and
tanpura, guzheng and xiao, choir and nose flute, lyre and aulos), percussion and
background sounds. Click sounds and victory flourishes also use each realm's
instruments and key. Toggle music with the ♪ button; volume and sound effects are
in the Codex settings.

**Controls:** mouse or touch, plus full keyboard play for every puzzle type (hints
are shown beside the board). Fonts are bundled, so the game works offline.

## Images & licensing
All 27 images are **public domain**. They are NASA works (U.S. Government works)
or artworks whose copyright has long expired. They were sourced from Wikimedia
Commons, and each licence was checked through the Commons API metadata. Full
attribution is in `assets/credits.json` and on the in-game *Image credits*
screen.

## Files
- `index.html`: screens and layout
- `css/fonts.css`, `assets/fonts/`: self-hosted fonts (SIL OFL)
- `css/style.css`: the visual identity (night-indigo vellum, gold-leaf line art, one accent colour per realm)
- `js/data.js`: realms, lore and level definitions (edit here to add seals)
- `js/puzzles.js`: puzzle engines
- `js/app.js`: campaign flow, atlas, progress (localStorage), sound effects
- `js/music.js`: generative ambient music engine
- `js/credits.js`, `assets/credits.json`: image attribution
- `js/duality.js`, `css/duality.css`: the light/dark crossing and the quantum pairs (shared with Pharmakon)

## Tests
```sh
node tests/run.mjs          # serves the project itself; engines, input, flow, music, assets
```

## Developer docs
See **[docs/DEVELOPER.md](docs/DEVELOPER.md)** for the architecture, data formats,
engine and music APIs, the par maths, the keyboard map, the test suite and the
remaining open questions.
