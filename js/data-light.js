/* The Fragments of Aether — realms, lore and level definitions.
   Every image is Public Domain (NASA works or pre-1929 art); see js/credits.js. */
(function () {
  const POLE = ((window.POLES = window.POLES || {}).light = { id: "light" });
window.PUZZLE_TYPES = { // shared by both poles
  slide: {
    name: "Sliding Stones",
    glyph: "▦",
    how: "One stone is missing. Click a stone in the same row or column as the gap to slide it (and any stones between) into the space. Arrow keys work too.",
  },
  swap: {
    name: "Scattered Shards",
    glyph: "⇄",
    how: "The shards are out of place. Click one shard, then another, to swap them. Shards that land in the right place lock in gold.",
  },
  swapturn: {
    name: "Shards of Chaos",
    glyph: "✶",
    how: "Shards are both scattered and turned. Click two shards to swap them. Click a selected shard again (or right-click any shard) to turn it a quarter turn.",
  },
  turn: {
    name: "Turning Tiles",
    glyph: "⟳",
    how: "Every tile is in place but turned. Click to turn a tile clockwise; right-click (or Shift+click) to turn it counter-clockwise.",
  },
  shift: {
    name: "Tides",
    glyph: "⇆",
    how: "Rows and columns wrap around like the tide. Drag a row sideways or a column up and down, or use the arrows at the edges.",
  },
  flip: {
    name: "Mirror Veil",
    glyph: "◐",
    how: "Some tiles show their dim, mirrored side. Clicking a tile flips it and the tiles directly above, below, left and right of it. Clear the veil from every tile.",
  },
  whirl: {
    name: "Whirlpool",
    glyph: "✣",
    how: "Click a gold pivot to whirl the four tiles around it clockwise. Right-click (or Shift+click) whirls them counter-clockwise.",
  },
  rings: {
    name: "Orrery Rings",
    glyph: "◎",
    how: "Click a ring to turn it clockwise; right-click, Shift+click or the direction toggle turns it the other way. The mouse wheel works too. On linked seals, every ring drags the next ring outward in the opposite direction.",
  },
  ziggurat: {
    name: "Stepped Seal",
    glyph: "◫",
    how: "Square terraces turn a quarter at a time. Click a terrace to turn it clockwise, right-click to turn it back. On linked seals, each terrace drags the next one outward.",
  },
};


/* ---------------- Words ----------------
   The voice is quiet, a little wry, fond of small concrete things; the myths are told sideways first.
   Lore is unfolded slowly and "masked":
     realm.epigraph   one line on the realm chart
     realm.intro      two short story pages on first entry
     level.flavor     card-style quote before a seal ({ text, by }); hints at the myth, never explains it
     level.myth       the plain telling, revealed only after the seal is broken; gathered on the realm chart
     level.chronicle  facts about the real image, folded away under "About this image" */

POLE.PROLOGUE = [
  "Everyone who has ever lived has looked up. That is the first thing to know about people. It may be the only thing.",
  "Once, somebody gathered all that looking-up into a jar. Nobody remembers who. Nobody ever remembers who; that is how you know the story is true.",
  "Then a hand lifted the lid, as hands do. The skies flew out and broke on the way down, and each fragment hid itself where it was first told.",
  "I stayed. I was caught under the lip, which is where I usually am. My name is Elpis. Pick up the pieces with me, Wayfinder. We have time. Time is all we have.",
];

POLE.EPILOGUE = [
  "The last fragment settles with a small sound, like a key turning in a door you did not know was locked.",
  "Look. A river of night, a burning bridge, a black road, a sea of milk, a silver river, seven small eyes. One sky. It was always one sky, seen from one small world by people who never met and still agreed it was worth a name.",
  "The lid stays open now. Stories are not meant to be kept. They are meant to leak.",
  "And I remain. I always remain. That is what I am for.",
];

POLE.REALMS = [
  {
    id: "kemet",
    name: "Kemet",
    subtitle: "The River of Night",
    culture: "Ancient Egyptian",
    color: "#e0b040",
    accent: "#3b6fd8",
    glyph: "sun",
    epigraph: "Every evening a goddess swallows the sun. Every morning she forgives it.",
    intro: [
      "In the Black Land the sky is not a ceiling. It is a woman, bent over the world on her fingertips and toes, and her body is full of stars.",
      "The first fragment fell here, into the river mud. Things that fall into the Nile do not stay lost. The river gives everything back in the end. Even the sun.",
    ],
    outro: "The night boat comes home. Elpis, softly: “The sky bends over the earth like a mother over a sleeping child. Remember that shape. You will see it again.”",
    levels: [
      {
        id: "kemet-1", title: "The Gift of the River", type: "slide", img: "kemet-nile",
        params: { n: 3, scramble: 60 },
        flavor: { text: "The river does not ask whether you deserve the flood. It simply arrives, every year, with the black earth in its arms.", by: "said on the riverbank, every summer" },
        myth: "The Greek traveller Herodotus called Egypt “the gift of the Nile.” Each year the flood laid down the black silt that gave Kemet, the Black Land, its name.",
        chronicle: "At night, seen from orbit, the Nile becomes a river of light: a glowing stem that opens into the lotus of its delta, with dark desert on both sides. Astronauts on the International Space Station took this photograph, and the cities still cling to the same strip of land that fed the pharaohs.",
      },
      {
        id: "kemet-2", title: "The Vault of Nut", type: "swap", img: "kemet-nut",
        params: { n: 4 },
        flavor: { text: "He has held his daughter up for longer than there have been arms. Asked if he is tired, he says only: “Someone has to make room.”", by: "overheard between earth and sky" },
        myth: "Shu, god of the air, holds the sky-goddess Nut above her husband Geb, the earth, so that life has room to grow between them.",
        chronicle: "Nut arches over the world, her body covered in stars. The ancient Egyptians may have seen her in the band of the Milky Way, with the sun travelling through her body each night.",
      },
      {
        id: "kemet-3", title: "The Weighing of the Heart", type: "rings", img: "kemet-judgement",
        params: { layers: 3, steps: 8, scramble: 10 },
        flavor: { text: "A heart is a very small thing to weigh. That is why we use a feather.", by: "Thoth, setting down his reed pen" },
        myth: "In the Hall of Two Truths, Anubis weighs the heart of the dead against the feather of Ma'at, goddess of truth and order. Thoth writes down the verdict, and Ammit, the Devourer, waits for any heart that is heavier.",
        chronicle: "The scribe Hunefer's Book of the Dead, painted about 1275 BCE, shows him passing the test. His heart weighed no more than the feather, and he was led to Osiris.",
      },
      {
        id: "kemet-4", title: "The Eye of Ra", type: "turn", img: "kemet-sun",
        params: { n: 4 },
        flavor: { text: "Twelve hours through the dark, past serpents, past gates whose names you must not forget. And at the end, every time, a morning.", by: "an oarsman of the night boat" },
        myth: "Each night the sun god Ra sails his boat through the Duat, the underworld, and fights the serpent Apep. Each dawn the sun is born again.",
        chronicle: "NASA's Solar Dynamics Observatory watches the sun in extreme ultraviolet light, which shows the magnetic loops and flares that the eye cannot see. Ra's eye is fiercer than the Egyptians ever imagined.",
      },
    ],
  },
  {
    id: "norse",
    name: "Yggdrasil",
    subtitle: "The Ash and the Aurora",
    culture: "Norse",
    color: "#8fd8ea",
    accent: "#6a7fd0",
    glyph: "tree",
    epigraph: "The world hangs from a tree, and the tree is being eaten. Nobody in the North finds this strange.",
    intro: [
      "Before anything there was a gap. Not empty, exactly. Yawning. Frost on one side, fire on the other, and in between the long breath of something about to begin.",
      "Nine worlds hang from the branches of an ash tree now, and the fragments are caught among them like kites. Mind the squirrel. He talks.",
    ],
    outro: "The bridge burns bright again. Elpis laughs: “Odin gave an eye for wisdom. You only gave your patience. A bargain, Wayfinder!”",
    levels: [
      {
        id: "norse-1", title: "Land of Fire and Ice", type: "shift", img: "norse-iceland",
        params: { n: 4, scramble: 14 },
        flavor: { text: "Ice remembers. Fire forgets. This island is where they argue.", by: "a skald, unwisely, at a wedding" },
        myth: "In the beginning lay Ginnungagap, the yawning void between the ice of Niflheim and the fire of Muspelheim. Where frost met flame, the first giant, Ymir, woke.",
        chronicle: "NASA's Terra and Aqua satellites photograph Iceland every day. In winter its glaciers glow white against the dark Atlantic, a living Ginnungagap.",
      },
      {
        id: "norse-2", title: "The World Tree", type: "whirl", img: "norse-yggdrasil",
        params: { n: 3, scramble: 12 },
        flavor: { text: "The eagle says the dragon is a liar. The dragon says the eagle is a fool. I only carry the messages. I may improve them a little.", by: "Ratatoskr, halfway up" },
        myth: "The Norns water the roots of Yggdrasil from the Well of Urd. The squirrel Ratatoskr runs up and down its trunk, carrying insults between the eagle at the top and the dragon Níðhöggr gnawing below.",
        chronicle: "Friedrich Wilhelm Heine drew this ash in 1886 for a German book of Norse myths. The eagle, the deer and the serpent are all here, with the worlds tangled in its roots.",
      },
      {
        id: "norse-3", title: "The Eight-Legged Steed", type: "flip", img: "norse-odin",
        params: { n: 4, scramble: 5 },
        flavor: { text: "He paid with one eye, and now he sees twice as much. Ask him what he would give for the second. He will not answer.", by: "the head of Mimir, who keeps the well" },
        myth: "Odin gave one of his eyes at Mimir's well in exchange for wisdom. He rides Sleipnir, the grey horse with eight legs, across the sky.",
        chronicle: "The Swedish painter John Bauer, famous for his trolls and forests, painted Odin's wild ride in the early 1900s.",
      },
      {
        id: "norse-4", title: "Bifröst Burning", type: "rings", img: "norse-aurora",
        params: { layers: 4, steps: 8, linked: true, scramble: 12 },
        flavor: { text: "I hear the grass growing and the wool lengthening on the sheep. I heard you coming three realms ago.", by: "Heimdall, at the bridge" },
        myth: "Bifröst, the burning rainbow bridge, joins Midgard, the world of people, to Asgard, the home of the gods. Heimdall guards it, and at the end of the world it will break.",
        chronicle: "An astronaut on the ISS photographed this aurora over Antarctica in 2017. Many modern storytellers have linked the northern and southern lights with the shimmering bridge of the gods.",
      },
    ],
  },
  {
    id: "maya",
    name: "Xibalba",
    subtitle: "The Road to the Underworld",
    culture: "Maya",
    color: "#46c48f",
    accent: "#d06a3a",
    glyph: "pyramid",
    epigraph: "Two brothers were invited to their own deaths, and they went, because it would have been rude not to.",
    intro: [
      "Below the world is a house with many rooms: a house of cold, a house of jaguars, a house of knives, a house of bats. Its lords love games, and they always win.",
      "Almost always. The fragments here lie along the Black Road, the one the brothers walked. Walk it carefully. If an owl asks you something, do not answer.",
    ],
    outro: "One brother rises as the sun and the other as the moon. Elpis watches the Black Road fade into dawn: “Even the Place of Fear can be outplayed, by the patient and the slightly rude.”",
    levels: [
      {
        id: "maya-1", title: "The Land of the Ceiba", type: "ziggurat", img: "maya-yucatan",
        params: { layers: 3, scramble: 8 },
        flavor: { text: "Every well here is a door. Most people only see water.", by: "a woman drawing water" },
        myth: "To the Maya, the great ceiba tree joined the underworld, the earth and the heavens, and the cenotes, the sinkholes of the Yucatán, were doorways down into Xibalba.",
        chronicle: "NASA's MODIS instrument captured the whole Yucatán Peninsula. Under its forest lies the edge of the Chicxulub crater, which may have helped create the region's many cenotes.",
      },
      {
        id: "maya-2", title: "The Book of Days", type: "slide", img: "maya-codex",
        params: { n: 4, scramble: 120 },
        flavor: { text: "The fires took the libraries. Four books hid. Books are better at hiding than people think.", by: "a scribe, counting on her fingers" },
        myth: "Only four Maya books survived the Spanish conquest. The finest, the Dresden Codex, is a folding bark-paper almanac of gods, rain, eclipses and Venus.",
        chronicle: "The Dresden Codex was painted around the 11th to 13th centuries. Its tables predict eclipses and the movements of Venus over centuries, using arithmetic built on zero and base twenty.",
      },
      {
        id: "maya-3", title: "The Morning Star", type: "flip", img: "maya-venus",
        params: { n: 4, scramble: 6 },
        flavor: { text: "She goes away for eight days and comes back sharper. Count the days. Then count them again.", by: "written in the margin of a table" },
        myth: "Venus disappears and returns in a cycle of 584 days, and Maya astronomers tracked it with great precision. Its first rising as the morning star was watched with care, and sometimes with fear.",
        chronicle: "Mariner 10 photographed Venus in 1974 on its way to Mercury. The clouds hide a surface hot enough to melt lead, the very place the codex scribes counted.",
      },
      {
        id: "maya-4", title: "The Black Road", type: "whirl", img: "maya-galaxy",
        params: { n: 4, scramble: 18 },
        flavor: { text: "The Lords said: walk until the road turns black. The brothers said: it is night, every road is black. For once, the Lords had nothing to say.", by: "a ballplayer, telling it badly" },
        myth: "The Popol Vuh tells how the Hero Twins, Hunahpu and Xbalanque, were called down to Xibalba to play the ballgame. They outwitted its lords and rose into the sky. Many scholars link the dark rift in the Milky Way to the road they walked.",
        chronicle: "Spitzer's infrared eyes looked straight through the dust of the dark rift to the crowded centre of our galaxy, where a black hole four million times the sun's mass lies hidden.",
      },
    ],
  },
  {
    id: "deva",
    name: "Kshira Sagara",
    subtitle: "The Churning of the Milk Ocean",
    culture: "Hindu",
    color: "#f39a3a",
    accent: "#3aa8c8",
    glyph: "lotus",
    epigraph: "If you want something that lasts forever, you must be ready to stir for a very long time, and to share the spoon with your enemies.",
    intro: [
      "The gods were tired. Tiredness is unbecoming in a god, so they did something difficult: they asked their enemies for help.",
      "A mountain for a churning stick. A serpent for a rope. A turtle underneath, so the whole thing would not sink. The ocean was made of milk, and it foamed, and things came up out of it. Some of them were fragments.",
    ],
    outro: "The nectar rises and the churning slows. Elpis sees the turtle's patience in you: “Whatever comes up from the ocean, poison or nectar, someone has to be willing to stir.”",
    levels: [
      {
        id: "deva-1", title: "Mount Mandara", type: "shift", img: "deva-manthan",
        params: { n: 4, scramble: 16 },
        flavor: { text: "Pull. Now let them pull. Now pull. It is like an argument, except at the end there is butter.", by: "a god, holding the serpent's tail" },
        myth: "The devas and the asuras churned the Ocean of Milk together for amrita, the nectar of immortality. Mount Mandara was the churning rod and the serpent Vasuki the rope, and Vishnu became the great turtle Kurma to hold the mountain up.",
        chronicle: "This painting, from about 1820, shows the whole churning: Vishnu as Kurma beneath the mountain, Vasuki coiled around it, and gods and demons hauling on either side.",
      },
      {
        id: "deva-2", title: "The Ocean of Milk", type: "whirl", img: "deva-milkyway",
        params: { n: 4, scramble: 22 },
        flavor: { text: "Someone had to drink it. He did not ask whose turn it was.", by: "said of the Blue-Throated One" },
        myth: "Before the nectar, the churning brought up Halahala, a poison strong enough to end the worlds. Shiva drank it and held it in his throat, which turned blue.",
        chronicle: "This composite of the Milky Way's core combines several NASA observatories. It is a churning sea of stars, gas and X-ray light, a cosmic ocean of milk.",
      },
      {
        id: "deva-3", title: "The Slow One", type: "rings", img: "deva-saturn",
        params: { layers: 4, steps: 12, linked: true, scramble: 14 },
        flavor: { text: "I am not late. Everyone else is early.", by: "Shani" },
        myth: "Shani, the planet Saturn, is the slowest of the Navagraha, the nine celestial influences. He rewards patience and justice.",
        chronicle: "Cassini saw Saturn at equinox in 2009, when sunlight fell edge-on to the rings and their shadows became thin lines across the planet.",
      },
      {
        id: "deva-4", title: "Guru of the Gods", type: "turn", img: "deva-jupiter",
        params: { n: 5 },
        flavor: { text: "The teacher has one great storm in his eye, and it is still thinking.", by: "a student, not paying attention" },
        myth: "Brihaspati, the planet Jupiter, is the teacher of the devas. In many Indian languages the planet is simply called Guru.",
        chronicle: "Hubble photographed Jupiter in 2014. The Great Red Spot, a storm larger than Earth, has been raging for at least 150 years and is slowly shrinking.",
      },
    ],
  },
  {
    id: "tian",
    name: "Tianhe",
    subtitle: "The Silver River",
    culture: "Chinese",
    color: "#e2533f",
    accent: "#e8c56a",
    glyph: "moon",
    epigraph: "Once a year, if the weather holds, a bridge made of birds.",
    intro: [
      "A weaver and a cowherd fell in love, which was not allowed, and a river was poured between them. Not a river of water. A river of light, too wide to cross.",
      "That is nearly the whole story. The rest is waiting. The fragments fell along its banks, and one fell on the moon, where a woman lives with a rabbit and does not complain.",
    ],
    outro: "The magpies gather into a bridge. Elpis smiles: “Once a year is enough, if you know someone is waiting on the far bank.”",
    levels: [
      {
        id: "tian-1", title: "The Lady of the Moon", type: "swap", img: "tian-change",
        params: { n: 5 },
        flavor: { text: "There was only enough for one. Everyone remembers what she drank. Nobody asks how quiet the moon is.", by: "the rabbit, between poundings" },
        myth: "Chang'e drank the elixir of immortality and floated up to the moon. She lives there with the Jade Rabbit, who pounds medicine in a mortar.",
        chronicle: "This hanging scroll, painted in the style of the Ming master Tang Yin (1470–1524), shows Chang'e holding a sprig of cassia, the tree that grows on the moon.",
      },
      {
        id: "tian-2", title: "The Jade Palace", type: "rings", img: "tian-moon",
        params: { layers: 5, steps: 8, linked: true, scramble: 14 },
        flavor: { text: "Every cut heals by morning. I could stop. But then what would I be?", by: "a woodcutter on the moon, axe raised" },
        myth: "On the moon, Wu Gang chops at a cassia tree that heals every cut. He is cursed to chop forever.",
        chronicle: "NASA's Lunar Reconnaissance Orbiter mapped the near side of the moon in great detail. China's Chang'e missions, named after the goddess, have landed there and brought samples home.",
      },
      {
        id: "tian-3", title: "The Banner of Heaven", type: "flip", img: "tian-banner",
        params: { n: 5, scramble: 6 },
        flavor: { text: "We laid heaven over her, folded, in case she needed directions.", by: "a mourner, long ago" },
        myth: "A silk banner from the tomb of Lady Dai, more than 2,100 years old, shows heaven: the sun with its crow, the crescent moon with its toad, and a serpent deity between them.",
        chronicle: "The Mawangdui banner, from the Han dynasty around 168 BCE, was found in 1972 so well preserved that its colours still glow.",
      },
      {
        id: "tian-4", title: "The Guest Star", type: "slide", img: "tian-crab",
        params: { n: 4, scramble: 160 },
        flavor: { text: "A guest arrived in the sky. It stayed twenty-three days, visible even at noon, and then politely left. We wrote it down.", by: "a court astronomer, probably" },
        myth: "In 1054, astronomers of the Song dynasty recorded a “guest star” in the constellation Taurus. It was bright enough to see in daylight for 23 days.",
        chronicle: "That guest star was a supernova. Its remains are the Crab Nebula, shown here in a Hubble mosaic. A pulsar spinning 30 times a second still beats at its heart.",
      },
    ],
  },
  {
    id: "moana",
    name: "Moananuiakea",
    subtitle: "Children of the Ocean Sky",
    culture: "Polynesian",
    color: "#2fc0b4",
    accent: "#ef7a5a",
    glyph: "star",
    epigraph: "The ocean is not what keeps the islands apart. It is what joins them.",
    intro: [
      "You do not need a map if you can read the swell against the hull, the colour under a cloud, the bird flying home at evening. The stars do the rest.",
      "A trickster once fished up whole islands with a hook made from his grandmother's jawbone. The fragments fell into his ocean, and they drift now from island to island, as everything here does.",
    ],
    outro: "The star compass is whole. Elpis takes your hand: “One realm left, the place where the jar first broke. Let us sail home.”",
    levels: [
      {
        id: "moana-1", title: "The Fishhook of Māui", type: "shift", img: "moana-islands",
        params: { n: 5, scramble: 18 },
        flavor: { text: "He told his brothers not to look back. They looked back. That is why the islands are in pieces.", by: "a fisherman, mending nets" },
        myth: "The demigod Māui hooked the bottom of the sea and hauled, and the islands rose one after another. In one Hawaiian telling, his brothers looked back, the line broke, and the land came up in separate pieces.",
        chronicle: "An ISS crew photographed the Hawaiian island chain, a line of volcanoes built as the Pacific Plate drifts over a hotspot. The islands still rise, just very slowly.",
      },
      {
        id: "moana-2", title: "Fleet of the Wayfinders", type: "turn", img: "moana-fleet",
        params: { n: 5 },
        flavor: { text: "We did not sail into the unknown. We sailed toward what we had not met yet. That is different.", by: "a navigator, to a visiting captain" },
        myth: "Polynesian voyagers settled the widest ocean on Earth in great double-hulled canoes, steering by the stars, the swells and the flight of birds.",
        chronicle: "William Hodges sailed on Captain Cook's second voyage and painted Tahiti's assembled war canoes in 1774. These were the kind of vessels that carried people across thousands of miles of open sea.",
      },
      {
        id: "moana-3", title: "Matariki Rising", type: "whirl", img: "moana-pleiades",
        params: { n: 5, scramble: 26 },
        flavor: { text: "When the little eyes come up before dawn, we say the names of our dead. Then we plan the planting.", by: "said in midwinter" },
        myth: "When the Pleiades rise before dawn in midwinter, the Māori new year of Matariki begins. In Hawaiʻi the same stars are called Makaliʻi.",
        chronicle: "The Pleiades are a young star cluster about 440 light-years away, wrapped in a reflection nebula of drifting dust. This image combines Hubble and Palomar data.",
      },
      {
        id: "moana-4", title: "The Fire of Pele", type: "ziggurat", img: "moana-bigisland",
        params: { layers: 4, linked: true, scramble: 12 },
        flavor: { text: "She is not destroying the island. She is still making it. Step back and let her finish.", by: "an old woman at the crater's edge" },
        myth: "Pele, goddess of volcanoes, makes her home in the crater of Kīlauea on Hawaiʻi Island. Every eruption builds new land.",
        chronicle: "From orbit, Hawaiʻi Island shows Mauna Kea, Mauna Loa and Kīlauea. Measured from the seafloor, Mauna Kea is taller than Everest.",
      },
    ],
  },
  {
    id: "elpis",
    name: "Elpis",
    subtitle: "The Jar Unsealed",
    culture: "Ancient Greek",
    color: "#f0a8c0",
    accent: "#d9b45a",
    glyph: "jar",
    finale: true,
    epigraph: "Everything flew out except one thing. People still argue about whether that was a mercy.",
    intro: [
      "There was a jar, not a box. The box came later, from a scholar's slip of the pen, and a slip of the pen can last five hundred years.",
      "A woman opened it because she wanted to know. That is all. Everything that hurts flew out, and something small stayed under the lip. This is where the Aether first broke. Three seals remain.",
    ],
    outro: "",
    levels: [
      {
        id: "elpis-1", title: "The Keyhole of Heaven", type: "slide", img: "elpis-keyhole",
        params: { n: 5, scramble: 260 },
        flavor: { text: "Every lock is also a window, if you are small enough.", by: "Elpis" },
        myth: "Hesiod tells of Pandora, the first woman, who opened a great jar, a pithos. It only became a “box” in the 1500s, through a mistranslation by Erasmus.",
        chronicle: "The Keyhole Nebula, photographed by Hubble, lies inside the great Carina Nebula, beside the doomed giant star Eta Carinae.",
      },
      {
        id: "elpis-2", title: "The One Who Opened", type: "swapturn", img: "elpis-pandora",
        params: { n: 4 },
        flavor: { text: "They call her the one who ruined everything. I call her the first person to ask a question.", by: "Elpis" },
        myth: "Every trouble in the world flew out of the jar. Hesiod says Pandora put the lid back just in time, and only Elpis, Hope, stayed inside.",
        chronicle: "John William Waterhouse painted Pandora in 1896 as a curious young woman leaning over a golden casket. The Greek poets told it differently: not a villain, simply the first person to wonder what was inside.",
      },
      {
        id: "elpis-3", title: "What Remained", type: "rings", img: "elpis-earthrise",
        params: { layers: 5, steps: 12, linked: true, scramble: 16 },
        flavor: { text: "I was never in the jar to be kept from you. I was in it so that you would come looking.", by: "Elpis" },
        myth: "Whether Hope was left in the jar as a gift or as one more trouble is a question the Greeks never settled. Readers still argue about it.",
        chronicle: "On 24 December 1968, Bill Anders of Apollo 8 photographed the Earth rising over the moon. Every sky in the jar was seen from that one small blue world, and the photograph has carried hope ever since.",
      },
    ],
  },
];
})();
