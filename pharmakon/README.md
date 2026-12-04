# Pharmakon: The Jar of Hungers

A dark variation of [The Fragments of Aether](../README.md). It uses the same nine puzzle engines and a
new jar. The Greeks used one word, *pharmakon*, for both medicine and poison. In this game a physician's
jar of remedies has broken, and every remedy in it has turned into a hunger. Elpis (Hope, the one thing
that stays in the jar) guides you, the Keeper, through seven cabinets that run across the pharmacological
spectrum, from the oldest depressant to modern biohacking. The pictures are public-domain photographs and
artworks of (in)famous addicts, antiheroes and dark fictional characters.

**Play:** <https://hermes2507.github.io/fragments-of-aether/pharmakon/>, or serve this folder locally (see below).

> **Status: beta.** The game is fully playable from prologue to epilogue, but it still needs two engines:
>
> - **A generative music engine.** The score is currently fixed Creative Commons recordings that are
>   *broken live* in the browser: slowed or sped up, filtered, bit-crushed, stuttered, reversed and echoed,
>   with the breakage shaped by each drug class and game phase. The goal is music generated from scratch
>   per cabinet and phase, with the "breakage" built into the composition itself.
> - **A generative picture engine.** Every image is currently a public-domain photograph or artwork from
>   Wikimedia Commons. The goal is to generate (or transform) the puzzle images while keeping the
>   portraits tied to the real history.

## Light and dark

The sun-and-moon button (above ♪) and *Return to Aether* on the title cross back into the light: the
original game, at the same place (same wheel, cabinet or seal). Seven seals are **quantum pairs** with
their twins in Aether. They share a scramble, you can observe the twin's picture on the same board, and breaking one
twin unseals the other across worlds. See [Duality](../README.md#duality-light-and-dark).

## The cabinets

| # | Cabinet | Spectrum | Faces in the jar |
|---|---|---|---|
| 1 | The Vine: The Green Hour | Alcohol & absinthe (depressant) | Degas' *L'Absinthe*, Jack London, Edgar Allan Poe, Al Capone |
| 2 | The Poppy: Milk of Sleep | Opium, laudanum, heroin (opioid) | the opium poppy, Coleridge, De Quincey, Billie Holiday |
| 3 | The White Leaf: Seven Per Cent | Coca, cocaine, caffeine (stimulant) | Vin Mariani, Freud, Sherlock Holmes, Jekyll & Hyde |
| 4 | The Smoke: Artificial Paradises | Hashish & tobacco (cannabinoid) | Tenniel's Caterpillar, Gautier, Baudelaire, Rimbaud |
| 5 | The Visions: The Powers of Air | Gases & psychedelics | Gillray's laughing-gas lecture, Humphry Davy, Havelock Ellis, Aleister Crowley |
| 6 | The Elixir: The Biohacker's Cabinet | Glands, blood & body-hacking | Brown-Séquard, Voronoff, Frankenstein (1910), Elizabeth Báthory |
| 7 | Pharmakon: The Jar Reopened (finale) | Remedy and poison | Delacroix's Mephistopheles, Nosferatu's Orlok, Rossetti's Pandora |

The lore uses the same masked structure as the original. Before a seal you see only an in-world quote.
The history is revealed after you break the seal, and the facts about each picture are folded under
*About this image*. The tone is unflinching but never glamorous: the game remembers people, it does not
recommend anything, and it describes no use of any substance. The Codex and the final screen include a help line
(SAMHSA, 1-800-662-4357 in the U.S.; findahelpline.com elsewhere).

## Broken music

Each cabinet plays one Creative Commons track by Kevin MacLeod (CC BY 3.0, sourced from Wikimedia
Commons). It runs through a broken-tape chain built with the Web Audio API (`js/music.js`):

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

The game phase sets the intensity: story (lightest) < map < city (cabinet chart) < puzzle (darker,
quieter) < challenge (the last seal of each cabinet: faster, crushed, frequent glitches). The glitches are
random, so the score never repeats exactly. Each recording was trimmed to about 1–2 minutes and
loudness-normalised (−21 LUFS) with ffmpeg. The credits screen lists every track with its licence and source, and it notes these changes, as CC BY requires.

`fetch()` doesn't work on `file://` pages, so if you open `index.html` directly the tracks play unbroken
through a plain `<audio>` element. Serve the folder over HTTP to hear them broken.

## Running and testing

```sh
python3 -m http.server 8000          # from this folder, then open http://127.0.0.1:8000/
node tests/run.mjs                   # full suite (Node ≥ 22 + Google Chrome); --quick for a shorter run
```

The suite covers the original engine, input, flow and words checks, plus checks for this variation: all 8
tracks fetch and decode, the scene-to-(track, phase) mapping is right, the levels for every cabinet and phase stay within limits, every glitch type
runs cleanly, every image is PD/CC0 at 1000×1000, the credits are complete, and the beta notice and help line are present.

On every push to `main`, `.github/workflows/pages.yml` runs both this suite and the original game's suite,
then deploys the repository to GitHub Pages only if both pass.

## Files

Same layout as the original (see `../docs/DEVELOPER.md`), with these differences:

- `js/data.js`: cabinets, lore and levels (the same puzzle-type layout per index as the original, so the difficulty curve matches)
- `js/music.js`: the broken-tape engine (same public API as the original synth engine)
- `js/credits.js`: generated from `assets/credits.json`. It holds `window.CREDITS` (images) and `window.MUSIC_CREDITS` (tracks)
- `assets/img/`: 27 images, 1000×1000; `assets/music/`: 8 MP3s at 96 kbps
- `css/style.css`: the "apothecary noir" palette and a glitch flicker on the title
- `js/duality.js`, `css/duality.css`: identical copies of the original's crossing and quantum-pair code (`data-world="dark"` on `<html>` selects this side)
