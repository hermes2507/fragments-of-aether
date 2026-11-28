/* Pharmakon — hungers, lore and level definitions.
   A variation of The Fragments of Aether: same puzzle engines, new jar.
   Every image is Public Domain or CC0 (see js/credits.js); every track is Creative Commons (see the credits screen). */

window.PUZZLE_TYPES = {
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
   Same masked structure as the original game:
     realm.epigraph   one line on the cabinet chart
     realm.intro      two short story pages on first entry
     level.flavor     card-style quote before a seal ({ text, by }), from an in-world voice; never explains
     level.myth       the history, revealed only after the seal is broken; gathered on the cabinet chart
     level.chronicle  facts about the real image, folded away under "About this image"
   Tone: unflinching but never glamorous. These were people (or the shadows people cast in fiction);
   the game remembers them whole, it does not recommend them. */

window.PROLOGUE = [
  "The Greeks had one word for medicine and poison: pharmakon. They did not think that was a contradiction. They thought it was a warning.",
  "Long after the first jar, somebody made a second one. A physician's jar, glazed and labelled, for remedies. Every remedy went in. Every remedy, given enough time and enough want, became a hunger.",
  "Then the lid slipped, as lids do. The hungers got out and broke, and each piece hid inside a face: a poet, a gangster, a detective who never lived, a countess who did.",
  "I stayed under the lip, which is where I usually am. My name is Elpis. Put the pieces back with me, Keeper. Not to judge anyone. To see them whole.",
];

window.EPILOGUE = [
  "The last shard slides home. The jar is whole again, and for the first time the label tells the truth.",
  "A green hour, a poppy, a white leaf, a curl of smoke, a laughing gas, a monkey gland, a hunger in a doorway. Every one of them began as a cure for something. Every one of them asked for a little more.",
  "The people in these pictures were not warnings. They were people. Some got free and some did not, and most were braver than the stories told about them.",
  "And I remain. I always remain. That is what I am for. If the hunger is yours, Keeper, say so out loud to someone. Somebody will hear.",
];

window.REALMS = [
  {
    id: "vine",
    name: "The Vine",
    subtitle: "The Green Hour",
    culture: "Alcohol & absinthe",
    color: "#c8553d",
    accent: "#9fc46a",
    glyph: "goblet",
    epigraph: "The oldest remedy in the cabinet. It was prescribed for everything, including itself.",
    intro: [
      "Every culture that learned to farm learned to ferment, usually in that order and sometimes in the other one. Wine was medicine, wages, sacrament and solvent long before it was a problem.",
      "The first shards fell where the glasses were. Paris at five o'clock, a Chicago warehouse, a Baltimore gutter. Mind the floor, Keeper. It is sticky with history.",
    ],
    outro: "The goblet is whole. Elpis rinses it and sets it upside down on the shelf. “One down. The next one smells of flowers. Do not trust it.”",
    levels: [
      {
        id: "vine-1", title: "The Green Hour", type: "slide", img: "vine-absinthe",
        params: { n: 3, scramble: 60 },
        flavor: { text: "Pour the water slowly over the sugar. Slower. There. Now she turns cloudy, and so do you.", by: "a waiter at the Nouvelle-Athènes" },
        myth: "Absinthe, the “green fairy”, was blamed for madness all over France, and five o'clock was called l'heure verte, the green hour. France banned it in 1915. The madness was mostly the alcohol.",
        chronicle: "Edgar Degas painted L'Absinthe in 1875–76, with the actress Ellen Andrée and the engraver Marcellin Desboutin posing at a Paris café. Shown in London in 1893, it was attacked as a moral lesson. Degas had simply painted what he saw.",
      },
      {
        id: "vine-2", title: "John Barleycorn", type: "swap", img: "vine-london",
        params: { n: 4 },
        flavor: { text: "He could outswim the bay and outwrite the century. He could not out-argue the bottle. Nobody wins that argument by talking.", by: "a deckhand on the Oakland waterfront" },
        myth: "In John Barleycorn (1913), Jack London wrote frankly about a lifelong partnership with drink that he called his “alcoholic memoirs”. He died in 1916, aged forty.",
        chronicle: "The photographer Arnold Genthe made this portrait sometime between 1906 and 1916. The print is in the Library of Congress.",
      },
      {
        id: "vine-3", title: "Nevermore", type: "rings", img: "vine-poe",
        params: { layers: 3, steps: 8, scramble: 10 },
        flavor: { text: "He was wearing somebody else's coat and could not say whose. He could not say much at all.", by: "a polling-day clerk in Baltimore" },
        myth: "In October 1849 Edgar Allan Poe was found delirious in a Baltimore street, in clothes that were not his. He died four days later. Drink was blamed then and is blamed still, but nobody knows for certain what killed him.",
        chronicle: "A daguerreotype made in 1849, the last year of Poe's life. This copy has been digitally restored.",
      },
      {
        id: "vine-4", title: "The Noble Experiment", type: "turn", img: "vine-capone",
        params: { n: 4 },
        flavor: { text: "They closed every bar in the country and called it a cure. All it cured was my poverty.", by: "a businessman, Chicago" },
        myth: "Prohibition (1920–1933) banned the sale of alcohol in the United States and handed the trade to bootleggers. Al Capone ran Chicago's share, was finally jailed in 1931 for tax evasion, and died in 1947 after a long decline from untreated syphilis.",
        chronicle: "This mugshot is dated 17 June 1931, the year Capone was convicted. It was not for murder or bootlegging, only for failing to pay tax on the profits.",
      },
    ],
  },
  {
    id: "poppy",
    name: "The Poppy",
    subtitle: "Milk of Sleep",
    culture: "Opium, laudanum, heroin",
    color: "#e0525e",
    accent: "#b49ad8",
    glyph: "poppy",
    epigraph: "It does not take away the pain. It takes away the part of you that minds.",
    intro: [
      "For most of history, the poppy was the only thing that worked. Surgeons, mothers and poets all kept a bottle of laudanum, opium dissolved in alcohol, the way you might keep aspirin.",
      "Its shards drifted somewhere warm and quiet and very far away. Speak softly here, Keeper. Everyone in this cabinet is half asleep.",
    ],
    outro: "The poppy head is whole and dry, and it rattles when Elpis shakes it. “Seeds,” she says. “That is all it ever was. Seeds and want.”",
    levels: [
      {
        id: "poppy-1", title: "Somniferum", type: "shift", img: "poppy-flower",
        params: { n: 4, scramble: 14 },
        flavor: { text: "Score the green pod at evening. Scrape the tears at dawn. The flower does not mind. The flower has never minded.", by: "a farmer's almanac, much thumbed" },
        myth: "Opium is the dried latex of the unripe seed pod. Around 1804 Friedrich Sertürner isolated its main alkaloid and named it morphine, after Morpheus, the god of dreams. Heroin was first made in 1874, and from 1898 Bayer sold it as a cough remedy.",
        chronicle: "The opium poppy, Papaver somniferum (“the sleep-bringing poppy”), from Köhler's Medizinal-Pflanzen, a German atlas of medicinal plants. This plate dates from 1897.",
      },
      {
        id: "poppy-2", title: "A Person from Porlock", type: "whirl", img: "poppy-coleridge",
        params: { n: 3, scramble: 12 },
        flavor: { text: "I only knocked about a horse. He looked at me as if I had burned a city down.", by: "a man on business from Porlock" },
        myth: "Coleridge said “Kubla Khan” came to him complete in an opium sleep in 1797, and that a visitor “on business from Porlock” interrupted him as he wrote it down. The rest was lost. He took laudanum for most of his life and could never stop.",
        chronicle: "Daniel Maclise drew Coleridge for Fraser's Magazine. This reproduction comes from an 1883 collection of Maclise's portraits of literary figures.",
      },
      {
        id: "poppy-3", title: "Confessions", type: "flip", img: "poppy-dequincey",
        params: { n: 4, scramble: 5 },
        flavor: { text: "He would tell you all about the pleasures. Then, if you stayed past midnight, he would tell you about the pains.", by: "his landlady in Edinburgh" },
        myth: "Confessions of an English Opium-Eater (1821) made Thomas De Quincey famous. He wrote about “the pleasures of opium” and then “the pains of opium”, and he went back to the drug for the rest of his life.",
        chronicle: "The Scottish painter James Archer portrayed De Quincey late in life. The writer spent his last decades in and around Edinburgh, still taking laudanum.",
      },
      {
        id: "poppy-4", title: "Lady Day", type: "rings", img: "poppy-holiday",
        params: { layers: 4, steps: 8, linked: true, scramble: 12 },
        flavor: { text: "They took her cabaret card, so she couldn't sing where she drank. She sang anyway. That was the part they couldn't take.", by: "a bartender on 52nd Street" },
        myth: "Billie Holiday struggled with heroin and alcohol for much of her life. In 1947 federal agents arrested her for narcotics and she spent most of a year in prison. The Bureau of Narcotics kept after her, and in 1959 she died at forty-four with police posted at her hospital bed.",
        chronicle: "William P. Gottlieb photographed Holiday at the Downbeat club in New York around February 1947. By his own wish, Gottlieb's jazz photographs entered the public domain in 2010.",
      },
    ],
  },
  {
    id: "coca",
    name: "The White Leaf",
    subtitle: "Seven Per Cent",
    culture: "Coca, cocaine, caffeine",
    color: "#ece6d6",
    accent: "#4fb7d8",
    glyph: "leaf",
    epigraph: "Everything is faster here, especially the bill.",
    intro: [
      "In the Andes, people have chewed coca leaves for thousands of years, against altitude and hunger and long roads. In the 1850s a German chemist pulled the alkaloid out of the leaf, and the leaf was never the same again.",
      "These shards will not sit still. They talk too much and they all have brilliant ideas. Keep up, Keeper, and remember to blink.",
    ],
    outro: "The white leaf lies flat and green again, the way it grew. Elpis presses it in a book. “Some things are only safe when they are slow.”",
    levels: [
      {
        id: "coca-1", title: "A Tonic for Popes", type: "ziggurat", img: "coca-mariani",
        params: { layers: 3, scramble: 8 },
        flavor: { text: "One glass before the sermon. His Holiness has never preached better, or longer.", by: "a cardinal's secretary" },
        myth: "Angelo Mariani's coca wine, launched in the 1860s, was Bordeaux steeped in coca leaves. Popes, presidents and novelists endorsed it, and Pope Leo XIII gave it a medal. It was the template for a whole shelf of “nerve tonics”, some of which became fizzy drinks.",
        chronicle: "Jules Chéret, often called the father of the modern poster, designed this advertisement for Vin Mariani in 1894.",
      },
      {
        id: "coca-2", title: "Über Coca", type: "slide", img: "coca-freud",
        params: { n: 4, scramble: 120 },
        flavor: { text: "He brought me a little vial for my nerves, and a monograph to explain it. I read the monograph. It was very persuasive.", by: "a patient in Vienna" },
        myth: "In 1884 the young neurologist Sigmund Freud published “Über Coca”, praising cocaine for fatigue, indigestion and morphine addiction. He used it to treat his friend Ernst von Fleischl-Marxow, who became addicted to both drugs and died in 1891.",
        chronicle: "Freud in 1885, the year after his cocaine paper, aged about twenty-nine.",
      },
      {
        id: "coca-3", title: "The Seven-Per-Cent Solution", type: "flip", img: "coca-holmes",
        params: { n: 4, scramble: 6 },
        flavor: { text: "Three times a day for many months I had watched this performance, but custom had not reconciled me to it.", by: "a doctor, lately of Afghanistan" },
        myth: "Arthur Conan Doyle's The Sign of Four (1890) opens with Sherlock Holmes injecting a seven-per-cent solution of cocaine to escape the boredom between cases, while Watson begs him to stop.",
        chronicle: "Sidney Paget drew Holmes for The Strand Magazine and gave him the face the world still pictures. This portrait dates from 1904.",
      },
      {
        id: "coca-4", title: "The Other Man in the Room", type: "whirl", img: "coca-hyde",
        params: { n: 4, scramble: 18 },
        flavor: { text: "The first dose was a door. By the end, the door opened by itself, and the master of the house was the guest.", by: "a butler, giving evidence" },
        myth: "In Stevenson's Strange Case of Dr Jekyll and Mr Hyde (1886), a respected doctor brews a drug that releases his worst self. Each time he needs more of it, until the change comes without the drug and he cannot change back.",
        chronicle: "A Pach Brothers photograph of the actor Richard Mansfield in his famous stage double role. A double exposure shows Jekyll standing tall and Hyde crouched beside him.",
      },
    ],
  },
  {
    id: "smoke",
    name: "The Smoke",
    subtitle: "Artificial Paradises",
    culture: "Hashish & tobacco",
    color: "#8fbf6a",
    accent: "#d9a05b",
    glyph: "pipe",
    epigraph: "Everything in this cabinet is slower than it looks and larger than it was.",
    intro: [
      "Smoke is the oldest way to send something up to the gods, and the gods kept sending it back down. Tobacco crossed the Atlantic in the 1500s. Hashish crossed the Mediterranean with Napoleon's soldiers.",
      "In 1840s Paris, a doctor and a handful of poets met in a grand old house to study hashish on themselves. Their shards are still hanging in the air like smoke. Do not breathe too deeply, Keeper.",
    ],
    outro: "The smoke settles into a shape and stays there. Elpis waves it away from her face. “It always tells you who you are. It never tells you the truth.”",
    levels: [
      {
        id: "smoke-1", title: "Who Are You?", type: "shift", img: "smoke-caterpillar",
        params: { n: 4, scramble: 16 },
        flavor: { text: "One side will make you grow taller, and the other side will make you grow shorter. Choose carefully. Or don't. I'm busy.", by: "someone on a mushroom" },
        myth: "In Lewis Carroll's Alice's Adventures in Wonderland (1865), a caterpillar sits on a mushroom smoking a hookah and asks Alice, “Who are you?” Then he tells her that one side of the mushroom will make her grow and the other will make her shrink.",
        chronicle: "John Tenniel engraved the illustrations for the first edition of Alice, and his Caterpillar has been the standard one ever since.",
      },
      {
        id: "smoke-2", title: "The Club of the Hashish-Eaters", type: "whirl", img: "smoke-gautier",
        params: { n: 4, scramble: 22 },
        flavor: { text: "The doctor took notes. The poets took second helpings. Between them they discovered nothing, beautifully.", by: "a footman at the Hôtel Pimodan" },
        myth: "In the 1840s Dr Jacques-Joseph Moreau studied hashish on himself and on volunteers at the Hôtel Pimodan in Paris. Théophile Gautier described those evenings in “Le Club des Hachichins” (1846).",
        chronicle: "Nadar, the great Paris portraitist, photographed Gautier around 1856.",
      },
      {
        id: "smoke-3", title: "Artificial Paradises", type: "rings", img: "smoke-baudelaire",
        params: { layers: 4, steps: 12, linked: true, scramble: 14 },
        flavor: { text: "He paid for paradise in instalments. The interest was the thing that ruined him.", by: "a moneylender on the Île Saint-Louis" },
        myth: "Charles Baudelaire's Les Paradis artificiels (1860) studied hashish and opium in exquisite detail. In the end he condemned them both for stealing the very will they seemed to set free.",
        chronicle: "Étienne Carjat photographed Baudelaire around 1862. It is the portrait most people picture when they hear his name.",
      },
      {
        id: "smoke-4", title: "Derangement of the Senses", type: "turn", img: "smoke-rimbaud",
        params: { n: 5 },
        flavor: { text: "He set out to see everything. By twenty he had seen enough, and went to Africa to sell coffee and guns.", by: "a schoolmaster in Charleville" },
        myth: "At sixteen, Arthur Rimbaud wrote that a poet must become a seer through “a long, immense and reasoned derangement of all the senses”. He tried it with absinthe, hashish and hunger, and gave up poetry before he was twenty-one.",
        chronicle: "Étienne Carjat photographed Rimbaud at seventeen. Not long afterwards Rimbaud attacked him with a sword-stick at a poets' dinner.",
      },
    ],
  },
  {
    id: "visions",
    name: "The Visions",
    subtitle: "The Powers of Air",
    culture: "Gases & psychedelics",
    color: "#c56cf0",
    accent: "#f5c542",
    glyph: "eye",
    epigraph: "Some doors open inward. Some open onto a lecture hall full of people laughing.",
    intro: [
      "Not every hunger is for more. Some are for elsewhere: a gas that makes the whole room funny, a cactus that turns a London flat into a field of jewels.",
      "These shards were scattered by people who experimented on themselves and wrote it all down. Science, mostly. Keep a notebook, Keeper. Keep a friend in the room.",
    ],
    outro: "The eye closes. Behind the lid, the colours go on for a while, then stop. Elpis says nothing for a long time, which is unusual.",
    levels: [
      {
        id: "visions-1", title: "The Powers of Air", type: "swap", img: "visions-gillray",
        params: { n: 5 },
        flavor: { text: "A shilling to breathe from the bag. Two to watch the bishop do it.", by: "a ticket seller on Albemarle Street" },
        myth: "Around 1800, nitrous oxide was a society entertainment: people paid to breathe it at lectures and laugh. Humphry Davy, who first studied it, noticed it dulled pain, but surgeons did not take the hint for more than forty years.",
        chronicle: "James Gillray's 1802 caricature of a lecture at the Royal Institution. Thomas Young administers the gas, a young Humphry Davy works the bellows, and Count Rumford looks on.",
      },
      {
        id: "visions-2", title: "Laughing Gas", type: "rings", img: "visions-davy",
        params: { layers: 5, steps: 8, linked: true, scramble: 14 },
        flavor: { text: "He came down to supper laughing, and could not tell us why, and asked for the bag again before the soup.", by: "a cook at the Pneumatic Institution" },
        myth: "Barely twenty, Humphry Davy breathed nitrous oxide at the Pneumatic Institution in Bristol and found it made him laugh, dance and write poetry. He shared it with his friends Coleridge and Southey; Southey decided the air of heaven must be made of it.",
        chronicle: "A copy after Sir Thomas Lawrence's portrait of Davy from around 1821, when he was President of the Royal Society.",
      },
      {
        id: "visions-3", title: "A New Artificial Paradise", type: "flip", img: "visions-ellis",
        params: { n: 5, scramble: 6 },
        flavor: { text: "Three buttons of a cactus, boiled into tea, alone, on a quiet afternoon. He called it research. The wallpaper called it something else.", by: "a neighbour in Brixton" },
        myth: "In the late 1890s the physician Havelock Ellis brewed mescal buttons from the peyote cactus into tea, alone in his London rooms, and wrote up his visions as “Mescal: A New Artificial Paradise” (1898).",
        chronicle: "Havelock Ellis photographed at about thirty.",
      },
      {
        id: "visions-4", title: "The Wickedest Man in the World", type: "slide", img: "visions-crowley",
        params: { n: 4, scramble: 160 },
        flavor: { text: "He handed round a cup at the door and said it was part of the rite. The critics went home and wrote about the music.", by: "a ticket-holder at Caxton Hall" },
        myth: "The occultist Aleister Crowley handed out mescal in a cup at his public Rites of Eleusis in London in 1910, wrote Diary of a Drug Fiend (1922), and was dependent on heroin for much of his later life. The press called him “the wickedest man in the world”. He enjoyed that.",
        chronicle: "A portrait of Crowley from around 1913.",
      },
    ],
  },
  {
    id: "elixir",
    name: "The Elixir",
    subtitle: "The Biohacker's Cabinet",
    culture: "Glands, blood & body-hacking",
    color: "#4fd1c5",
    accent: "#e85d75",
    glyph: "helix",
    epigraph: "The newest cabinet holds the oldest want: not to feel better, but to stay.",
    intro: [
      "Today it is called biohacking: hormones, nootropics, young blood, cold plunges, a dozen supplements before breakfast. It was here long before the word. Every century has its glands and its sparks.",
      "These shards belong to people who tried to rewrite the body, and to the stories that warned them. Wash your hands, Keeper. This cabinet is a laboratory.",
    ],
    outro: "The helix closes up, rung by rung. Elpis taps it with a fingernail. “They all wanted more time. Nobody ever asked the time what it wanted.”",
    levels: [
      {
        id: "elixir-1", title: "The Elixir of 1889", type: "shift", img: "elixir-brownsequard",
        params: { n: 5, scramble: 18 },
        flavor: { text: "He climbed the laboratory stairs two at a time and told the whole Society. They took notes. They also took the stairs more slowly.", by: "a porter at the Société de Biologie" },
        myth: "In 1889, aged seventy-two, the physiologist Charles-Édouard Brown-Séquard told the Société de Biologie in Paris that he had injected himself with extracts of dog and guinea-pig testicles and felt decades younger. Thousands bought the “Elixir”. It was almost certainly placebo, but the science of hormones grew from it.",
        chronicle: "A studio portrait of Brown-Séquard from around 1875.",
      },
      {
        id: "elixir-2", title: "Monkey Glands", type: "turn", img: "elixir-voronoff",
        params: { n: 5 },
        flavor: { text: "He kept the apes in a castle on the Riviera and the patients in the best hotels. Both were very well fed.", by: "a gardener near Menton" },
        myth: "In the 1920s the surgeon Serge Voronoff grafted thin slices of chimpanzee and baboon testicle onto wealthy men who wanted their youth back. Hundreds paid. Within a decade science had moved on and he had become a punchline.",
        chronicle: "A Bain News Service press photograph of Voronoff, now in the Library of Congress.",
      },
      {
        id: "elixir-3", title: "The Spark", type: "whirl", img: "elixir-frankenstein",
        params: { n: 5, scramble: 26 },
        flavor: { text: "He built a better man out of spare parts, and when it opened its eyes he ran. That is the whole of science, some days.", by: "a lab assistant, Ingolstadt" },
        myth: "Mary Shelley's Frankenstein (1818) is the first great story of body-hacking: a student builds a man from parts, wakes him with a spark, and then runs from what he has made.",
        chronicle: "Edison Studios filmed the first Frankenstein in 1910, directed by J. Searle Dawley, with Charles Ogle as the creature. For decades the film was thought lost.",
      },
      {
        id: "elixir-4", title: "The Blood Countess", type: "ziggurat", img: "elixir-bathory",
        params: { layers: 4, linked: true, scramble: 12 },
        flavor: { text: "They say she bathed in it. They said it a hundred years later, when nobody could check.", by: "an archivist at Čachtice" },
        myth: "Countess Elizabeth Báthory of Hungary (1560–1614) was accused of torturing and killing many young women and was walled up in her castle. The famous tale that she bathed in their blood to stay young appeared more than a century after she died; there is no evidence for it.",
        chronicle: "A later copy of a lost portrait painted when Báthory was about twenty-five.",
      },
    ],
  },
  {
    id: "jar",
    name: "Pharmakon",
    subtitle: "The Jar Reopened",
    culture: "Remedy and poison",
    color: "#e2b96b",
    accent: "#9fc46a",
    glyph: "jar",
    finale: true,
    epigraph: "Everything flew out except one thing. People still argue about whether that was a mercy.",
    intro: [
      "Every hunger in this jar was sold, at first, as a cure. That is not a trick. It is the oldest and most honest thing about them: they work, until they are all that works.",
      "Three seals remain, and they are the oldest ones. A bargain, a hunger that will not die, and the woman who lifted the lid.",
    ],
    outro: "",
    levels: [
      {
        id: "jar-1", title: "The Bargain", type: "slide", img: "jar-mephisto",
        params: { n: 5, scramble: 260 },
        flavor: { text: "Youth, first. Everyone asks for youth first. Then knowledge, then love, then a little more time to enjoy them. The price never changes.", by: "a gentleman in red, very polite" },
        myth: "In Goethe's Faust, the scholar sells his soul to Mephistopheles for knowledge and pleasure. His very first payment is a witch's potion that makes him young again.",
        chronicle: "Eugène Delacroix made seventeen lithographs for a French edition of Faust in 1828. Here Mephistopheles flies over a sleeping town.",
      },
      {
        id: "jar-2", title: "The Hunger That Does Not Die", type: "swapturn", img: "jar-orlok",
        params: { n: 4 },
        flavor: { text: "He does not want to be invited in. He wants to be needed. There is a difference, and he knows it better than you.", by: "an estate agent in Wisborg" },
        myth: "F. W. Murnau's Nosferatu (1922) was an unauthorised Dracula. Bram Stoker's widow sued, and a court ordered every print destroyed; some survived. The vampire is the oldest picture of addiction there is: a hunger that outlives its host.",
        chronicle: "Max Schreck as Count Orlok, from the film's 1922 release.",
      },
      {
        id: "jar-3", title: "What Remained", type: "rings", img: "jar-pandora",
        params: { layers: 5, steps: 12, linked: true, scramble: 16 },
        flavor: { text: "I was never in the jar to be kept from you. I was in it so that you would come looking.", by: "Elpis" },
        myth: "Hesiod tells of Pandora, who opened a great jar, a pithos; it became a “box” only in the 1500s. Every trouble flew out, and only Elpis, Hope, stayed inside. Whether Hope was a gift or one more trouble, the Greeks never settled.",
        chronicle: "Dante Gabriel Rossetti painted Pandora in 1871, with Jane Morris as his model, holding a casket that is already breathing out red smoke.",
      },
    ],
  },
];
