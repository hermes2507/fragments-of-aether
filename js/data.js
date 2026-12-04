/* Pharmakon — the jar and its two faces.
   One jar, seven cabinets, each with a bright face (js/data-light.js: the myths of the sky, Hope, the remedy)
   and a dark face (js/data-dark.js: the hungers, the faces in the jar). The same seal index on each face has
   the same puzzle type and parameters. This file holds what belongs to the whole jar: the prologue, the
   epilogue for when both faces are whole, the Hermetic frame, and one "polarity" page per face of each cabinet
   (appended to that cabinet's intro), so each face points at the other. Loaded after both pole files.

   Tone: as both poles. Quiet, a little wry, unflinching but never glamorous. The game describes no use of any
   substance; it remembers people and myths, it does not recommend anything. */
(function () {
  "use strict";
  const P = window.POLES;

  window.FACES = {
    light: { name: "The bright face", short: "Aether", player: "Wayfinder", place: "realm", map: "atlas", glyph: "☀" },
    dark: { name: "The dark face", short: "the hungers", player: "Keeper", place: "cabinet", map: "wheel", glyph: "☾" },
  };

  /* The Kybalion (1908, public domain): the Principles of Polarity and Rhythm, quoted exactly. */
  window.KYBALION = {
    polarity: "Everything is Dual; everything has poles; everything has its pair of opposites; like and unlike are the same; opposites are identical in nature, but different in degree; extremes meet; all truths are but half-truths; all paradoxes may be reconciled.",
    rhythm: "Everything flows, out and in; everything has its tides; all things rise and fall; the pendulum-swing manifests in everything; the measure of the swing to the right, is the measure of the swing to the left; rhythm compensates.",
    source: "The Kybalion (1908)",
  };

  window.PROLOGUE = [
    "The Greeks had one word for medicine and poison: pharmakon. They did not think that was a contradiction. They thought it was a warning.",
    "There was only ever one jar. Turn it to the light and it holds every sky people ever looked up at, and every remedy they found under it. Turn it to the dark and it holds the same things, wanting more.",
    "An old book of the Hermetists says that everything has two poles, and that the poles are one thing in different degrees. Heat and cold. Cure and hunger. Hope, and the hand that lifts the lid.",
    "Then the lid slipped, as lids do. Both faces broke. On the bright face each shard hid inside a myth. On the dark face each one hid inside a person.",
    "I stayed under the lip, which is where I usually am. My name is Elpis. On the bright face they will call you Wayfinder, and on the dark face Keeper. It is the same person. It always is. Turn the jar whenever you need to. It is only whole when both faces are.",
  ];

  window.WHOLE = [
    "Both faces are whole. Turn the jar now and nothing in it changes. Only the light does.",
    "The river and the cup. The tree and the poppy. The cacao of kings and the white leaf. The churned sea and the smoke. The elixir on the moon and the gas in the lecture hall. The fire that renews and the blood that would not let go. Hope, and the hand that lifted the lid.",
    "The old book says the swing to the right is the measure of the swing to the left. Every high is paid for in the same coin. That is not a sermon. It is bookkeeping.",
    "It also says a mind can be moved along its pole, degree by degree, the way water warms. Nobody jumps from one end to the other. People walk. Some walk with help, and that still counts as walking.",
    "And I remain, on both faces, under the lip. That is what I am for. If the hunger is yours, say so out loud to someone. Somebody will hear.",
  ];

  /* One page per face of each cabinet, appended to its intro: the bright face names its dark cabinet, and back. */
  const POLARITY = [
    ["This is the bright face of the cabinet of the Vine. In Kemet beer was wages and wine was for the gods, and the physicians of the Ebers papyrus stirred their medicines into both. Once, the story goes, a flood of red beer was all that stopped a raging goddess from devouring the world. She drank, she slept, and she woke up kind.",
      "Turn the jar and this cabinet shows its bright face: Kemet, where beer was wages and a flood of red beer once put a raging goddess to sleep and woke her up kind. The same cup. A different degree."],
    ["This is the bright face of the cabinet of the Poppy. Odin hung nine nights on the windy tree, wounded and unfed, and came down holding the runes. The North never pretended that wisdom was painless. On the other face the poppy makes the same offer backwards: no pain, and no runes either.",
      "Turn the jar and this cabinet shows its bright face: Yggdrasil, where a god hung nine nights in pain and came down knowing something. The poppy offers the opposite bargain. Both cost an eye, one way or another."],
    ["This is the bright face of the cabinet of the White Leaf. The Maya frothed bitter cacao for weddings and for kings, and buried their dead with a cup of it. A gentle quickening, poured from a height and shared. The other face of this cabinet pours faster, and alone.",
      "Turn the jar and this cabinet shows its bright face: Xibalba, where the Maya frothed bitter cacao for weddings and kings and buried their dead with a cup of it. The same quickening, taken slowly and in company."],
    ["This is the bright face of the cabinet of the Smoke. When gods and demons churned the ocean, the first thing to rise was poison. Shiva drank it to save the world and held it in his throat, which turned blue. The nectar came afterwards. The leaf of the other face is still offered to him.",
      "Turn the jar and this cabinet shows its bright face: the Ocean of Milk, where the poison rose before the nectar and a god held it in his throat so that nobody else had to swallow it. Holding is not the same as swallowing."],
    ["This is the bright face of the cabinet of the Visions. Chang'e swallowed the elixir of immortality and floated up to the moon, where a jade rabbit still pounds new elixirs in a mortar. Real emperors drank real elixirs of mercury and cinnabar, and some of them died of living forever.",
      "Turn the jar and this cabinet shows its bright face: Tianhe, where a woman drank the elixir and rose to the moon, and a rabbit has been grinding the recipe ever since. Every vision promises to lift you. The moon is a long way from anyone."],
    ["This is the bright face of the cabinet of the Elixir. Māui slowed the sun with ropes and fished up islands, and last of all he tried to crawl through Hine-nui-te-pō, the goddess of death, to win forever for everyone. She woke. He did not. The first body-hacker failed, and the ocean remembers him fondly anyway.",
      "Turn the jar and this cabinet shows its bright face: Moananuiakea, where Māui slowed the sun and tried to crawl through the goddess of death to win forever for everybody. She woke up. It is possible to want too much and still be loved."],
    ["This is the bright face of the jar itself. Turn it over and it is the same clay with a different name. Hope and hunger kept house together under one lid for a very long time. That is the whole secret, and it is not much of one.",
      "Turn the jar and this is the bright face of the same clay: Elpis, the jar unsealed, where Hope stayed behind. Everything that flew out of this jar flew out of that one. Everything that stayed, stayed in both."],
  ];
  P.light.REALMS.forEach((r, i) => { r.intro = r.intro.concat(POLARITY[i][0]); r.twinName = P.dark.REALMS[i].name; });
  P.dark.REALMS.forEach((r, i) => { r.intro = r.intro.concat(POLARITY[i][1]); r.twinName = P.light.REALMS[i].name; });
})();
