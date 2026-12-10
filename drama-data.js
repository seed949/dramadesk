// DramaDesk data + deterministic Continuity Checker.
// Pure module: no DOM, no network, no key. Imported by the page script (script.js)
// and by the action bridge (bridge/bridge-actions.js), so both run the same rules.
// Facts copied from the locked character sheet
// (~/workspace/goals/lynk-id-store-fixes-and-promotion/files/30-super-prompt-drama/karakter-sheet-fajar-nadia-rudi.md)
// and from the Episode 9 script (ep9-naskah.md). Sinta's facts come from Seed's
// locked brief: she is not in the sheet file, which covers Fajar, Nadia and Rudi.

export const CHARACTERS = [
  {
    id: "fajar",
    name: "Fajar",
    age: 33,
    role: "Nadia's husband, office worker",
    heightCm: 175,
    build: "lean",
    hair: "short neat black hair",
    face: "clean-shaven, sharp defined jawline, clear striking eyes, tired eyes with slight dark circles",
    skin: "medium tan skin",
    outfit: {
      office: "crisp white office shirt with a loosened dark tie and dark trousers",
      home: "dark polo shirt and dark trousers",
    },
    signatureProp: "loosened dark tie at the office",
    traits: ["hard-working", "stressed", "avoids conflict", "feels guilty but does not dare to be honest", "desperately wants a child"],
    voice: "calm low voice, speaks slowly when stressed",
    lockedBlock: "Fajar, a strikingly handsome and gentlemanly 33-year-old Indonesian man, 175 cm, lean build, short neat black hair, clean-shaven, sharp defined jawline, clear striking eyes, smooth skin, refined elegant features, calm confident demeanor, tired eyes with slight dark circles, medium tan skin. He wears a crisp white office shirt with a loosened dark tie and dark trousers at work; at home a dark polo shirt and dark trousers. Calm low voice, speaks slowly when stressed.",
  },
  {
    id: "nadia",
    name: "Nadia",
    age: 30,
    role: "Fajar's wife, homemaker",
    heightCm: 160,
    build: "slender",
    hair: "long black hair past her shoulders",
    face: "innocent caring face, soft gentle warm eyes, kind pure expression",
    skin: "fair-medium skin",
    outfit: {
      home: "simple plain cream blouse and a long simple grey skirt",
      out: "modest soft-coloured dress",
    },
    signatureProp: "cold tea left untouched on the dining table",
    traits: ["loving", "patient", "sensitive to changes in her husband", "strong in the end", "loyal but not naive"],
    voice: "soft warm voice, speaks gently, breaks when emotional",
    lockedBlock: "Nadia, a 30-year-old Indonesian woman, 160 cm, slender, long black hair past her shoulders, innocent caring face, soft gentle warm eyes, kind pure expression, fair-medium skin. She wears a simple plain cream blouse and a long simple grey skirt at home. Soft warm voice, speaks gently, breaks when emotional.",
  },
  {
    id: "sinta",
    name: "Sinta",
    age: 25,
    role: "Nadia's cousin, fresh graduate, living with Fajar and Nadia",
    heightCm: 158,
    build: "slim",
    hair: "shoulder-length black hair",
    face: "bright cheerful face, big warm eyes",
    skin: "light-medium skin",
    outfit: {
      home: "light blue denim jacket, white T-shirt, jeans and white sneakers",
      out: "light blue denim jacket, white T-shirt, jeans and white sneakers",
    },
    signatureProp: "white sneakers",
    traits: ["cheerful", "innocent", "close to Fajar"],
    addressNote: "Sinta calls Nadia \"Mbak\", never \"Kak\".",
    lockedBlock: "Sinta, a 25-year-old Indonesian woman, 158 cm, slim, shoulder-length black hair, bright cheerful face, big warm eyes, fresh youthful expression, light-medium skin. She wears a casual light blue denim jacket over a white T-shirt and jeans, hair neatly styled, light makeup. She calls Nadia \"Mbak\".",
  },
  {
    id: "rudi",
    name: "Rudi",
    age: 34,
    role: "Fajar's office friend, bad influence",
    heightCm: null,
    build: "slightly heavy build",
    hair: "short spiky black hair",
    face: "playful smug grin",
    skin: "medium skin",
    outfit: {
      office: "light blue office shirt with rolled-up sleeves, no tie, black watch on his left wrist",
      home: "light blue shirt with rolled-up sleeves, no tie, black watch on his left wrist",
    },
    signatureProp: "black watch on his left wrist",
    traits: ["loud", "jokey", "provocative", "treats cheating as normal"],
    voice: "loud playful voice, teasing tone, laughs easily",
    lockedBlock: "Rudi, a 34-year-old Indonesian man, slightly heavy build, short spiky black hair, playful smug grin, medium skin. He wears a light blue office shirt with rolled-up sleeves, no tie, and a black watch on his left wrist. Loud playful voice, teasing tone, laughs easily.",
  },
];

export const CHARACTER_BY_ID = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
export const CHARACTER_BY_NAME = Object.fromEntries(CHARACTERS.map((c) => [c.name.toLowerCase(), c]));

// Locked house rules, from the character sheet.
export const HOUSE_RULES = {
  home: "Modern luxury house: large dining room with a wooden table and candles, living room with a cream sofa, marble floor, big windows with a night city view.",
  office: "Fajar's modern office.",
  cafe: "Cafe where the office friends hang out.",
};

// Partner site. Production URLs (hosted on GitHub Pages) — see README.md.
export const PARTNER = {
  label: "Character Sheet Desk",
  network: "character_sheet_desk",
  networkUrl: "https://seed949.github.io/character-sheet-desk/character_sheet_desk",
  pageUrl: "https://seed949.github.io/character-sheet-desk/",
};

export const BEATS = [
  {
    id: "sacrifice-hook",
    name: "Sacrifice Hook",
    when: "Opening scenes (preview, scenes 1-2)",
    description: "Open on a quiet sacrifice or injustice: the wife gives without being seen, the husband belittles or does not notice.",
    example: "EXTREME CLOSE-UP INSERT: Nadia's fingers tighten around a cold teacup she poured an hour ago.",
  },
  {
    id: "short-confrontation",
    name: "Short Confrontation",
    when: "Middle scenes",
    description: "A short confrontation: sharp dialogue, one or two lines per scene, over-the-shoulder framing, hard cut between faces.",
    example: "EXTREME CLOSE-UP INSERT: Sinta's hand stops stirring the tea mid-circle.",
  },
  {
    id: "third-person-twist",
    name: "Twist Through a Third Person",
    when: "Late scenes",
    description: "The truth comes out through a third person, never through a confession speech.",
    example: "EXTREME CLOSE-UP INSERT: Rudi laughs and repeats the story Fajar told at the office.",
  },
  {
    id: "object-twist",
    name: "Twist Through an Object",
    when: "Late scenes",
    description: "The truth comes out through an object that returns in another scene: a prop that proves the story is real.",
    example: "EXTREME CLOSE-UP INSERT: the same cold teacup, now with lipstick on the rim that is not Nadia's.",
  },
  {
    id: "silent-reaction",
    name: "Silent Reaction Shot",
    when: "Any scene with a hard line",
    description: "Do not force lip-sync on a hard line. Deliver it as calm voice-over on a reaction shot of the listener, lips not moving.",
    example: "EXTREME CLOSE-UP INSERT: Nadia's eyes in the mirror, not really seeing herself.",
  },
  {
    id: "echo-hook",
    name: "Echo Hook",
    when: "Final scene",
    description: "Echo the hook line from the middle of the episode in the last scene, so the episode closes on the same wound.",
    example: "EXTREME CLOSE-UP INSERT: Fajar's sleeping back in the dark; Nadia's hand does not reach for him.",
  },
  {
    id: "viewer-question-close",
    name: "Viewer Question Close",
    when: "End of the episode",
    description: "Close with a question to the viewers, never with a moral lecture.",
    example: "On-screen card: \"If you were Nadia, would you ask, or stay silent?\"",
  },
  {
    id: "close-up-insert",
    name: "Extreme Close-Up Insert",
    when: "Every scene, exactly one",
    description: "Every scene needs exactly one extreme close-up insert: one small physical action or prop detail that tells the story without dialogue.",
    example: "EXTREME CLOSE-UP INSERT: a spoonful of food placed on Sinta's plate while Nadia's own plate stays empty.",
  },
];

export const THEMES = [
  {
    id: "after-confession",
    title: "After the Confession",
    logline: "The morning after Sinta's confession in the car: Nadia does not know what was said, she only feels her husband slipping away.",
    hook: "Nadia waits at the dining table with tea gone cold.",
    conflict: "Nadia presses Sinta and Fajar for the truth; both dodge.",
    twist: "Nadia watches from the window: Fajar laughs freely with Sinta on the terrace.",
    closingQuestion: "That smile... it has not been for me for a long time.",
  },
  {
    id: "silent-sacrifice",
    title: "A Wife's Silent Sacrifice",
    logline: "Nadia pays for everything in silence while Fajar thinks the money comes from nowhere.",
    hook: "Nadia sells her own things so the house keeps running.",
    conflict: "Fajar mocks the small money Nadia brings home.",
    twist: "A third person reveals whose money paid the bills all along.",
    closingQuestion: "If you were Nadia, would you tell him, or keep paying in silence?",
  },
  {
    id: "third-person-truth",
    title: "The Third Person's Truth",
    logline: "Rudi brags at the office about what Fajar told him, and the story reaches Nadia through someone else.",
    hook: "Fajar smiles alone at his office screen.",
    conflict: "Nadia hears a version of her own marriage from a stranger.",
    twist: "Rudi, joking, repeats Fajar's words back to Nadia.",
    closingQuestion: "Who should Nadia believe: her husband, or his friend?",
  },
  {
    id: "seven-years-apart",
    title: "Seven Years, Growing Apart",
    logline: "Seven years of marriage, no children, and a husband who is happier with someone else in the house.",
    hook: "Nadia lies awake counting seven years in the dark.",
    conflict: "Every small kindness Fajar gives Sinta is one Nadia stopped receiving.",
    twist: "An object from their wedding day shows how far they have drifted.",
    closingQuestion: "Seven years... why does it feel like I am getting further away?",
  },
];

// Episode template: 7-second preview + 12 scenes x 10 seconds, dialogue only, no music.
export const EPISODE_TEMPLATE = {
  previewSeconds: 7,
  sceneSeconds: 10,
  sceneCount: 12,
  totalSeconds: 127,
  format: "Vertical 9:16, realistic AI video, camera 100% static, hard cuts, dialogue in Indonesian, no background music.",
  preview: {
    id: "preview",
    title: "Preview — 'SEBELUMNYA...' (7 seconds)",
    location: "Bedroom door, home",
    description: "A 7-second recap of the previous episode's ending, with a burned-in 'SEBELUMNYA...' label.",
  },
  scenes: [
    { id: "scene-1", title: "Scene 1", location: "Dining room, home", time: "Morning", slot: "Hook: the sacrifice or injustice, shown not told." },
    { id: "scene-2", title: "Scene 2", location: "Dining room / kitchen, home", time: "Morning", slot: "Pressure: Nadia pushes, Sinta dodges." },
    { id: "scene-3", title: "Scene 3", location: "Dining room, home", time: "Morning", slot: "Fajar enters; the triangle is visible in one frame." },
    { id: "scene-4", title: "Scene 4", location: "Office", time: "Midday", slot: "Quiet beat: Fajar alone, no dialogue or one short line." },
    { id: "scene-5", title: "Scene 5", location: "Terrace, home", time: "Afternoon", slot: "Warmth in the wrong place: Fajar and Sinta at ease." },
    { id: "scene-6", title: "Scene 6", location: "Living room, home", time: "Afternoon", slot: "Hook: Nadia watches from the window." },
    { id: "scene-7", title: "Scene 7", location: "Living room, home", time: "Afternoon", slot: "Nadia pretends to be busy; the mask slips." },
    { id: "scene-8", title: "Scene 8", location: "Dining room, home", time: "Evening", slot: "Dinner for three: closeness on one side, silence on the other." },
    { id: "scene-9", title: "Scene 9", location: "Bedroom, home", time: "Night", slot: "Nadia in front of the mirror; Fajar does not see her." },
    { id: "scene-10", title: "Scene 10", location: "Bedroom, home", time: "Night", slot: "Short confrontation: the direct question." },
    { id: "scene-11", title: "Scene 11", location: "Bedroom, home", time: "Night", slot: "Nadia cannot sleep; the house is quiet." },
    { id: "scene-12", title: "Scene 12", location: "Bedroom, home", time: "Night", slot: "Echo hook: the closing line mirrors the middle hook." },
  ],
};

function line(speaker, text, en) {
  return { speaker, line: text, en };
}

// The real Episode 9 script ("Sesudah Curhat", from ep9-naskah.md):
// preview + 12 scenes, dialogue only. Used as the default draft; it must pass
// the continuity check with zero findings.
export function defaultDraft(themeId = "after-confession") {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  if (theme.id !== "after-confession") {
    return {
      theme: theme.id,
      themeTitle: theme.title,
      scenes: EPISODE_TEMPLATE.scenes.map((s) => ({
        id: s.id,
        title: s.title,
        location: s.location,
        time: s.time,
        characters: [],
        conflict: s.slot,
        twist: "",
        closing: "",
        action: "",
        insert: "EXTREME CLOSE-UP INSERT: one small physical action or prop detail that tells the story without dialogue.",
        dialogue: [],
      })),
      preview: {
        id: "preview",
        title: EPISODE_TEMPLATE.preview.title,
        location: EPISODE_TEMPLATE.preview.location,
        action: theme.hook,
        insert: "EXTREME CLOSE-UP INSERT: a hand knocking softly on a closed door.",
        dialogue: [],
      },
      draftText: "",
    };
  }
  const S = (id, title, location, time, characters, action, insert, dialogue) => ({
    id, title, location, time, characters, conflict: "", twist: "", closing: "", action, insert, dialogue,
  });
  return {
    theme: theme.id,
    themeTitle: theme.title,
    scenes: [
      S("scene-1", "Scene 1 — Nadia waits for Sinta", "Dining room, home", "Morning", ["nadia", "sinta"],
        "Morning. Nadia sits at the dining table, a cup of tea in front of her gone cold. Sinta comes down with puffy eyes and walks straight to the kitchen without looking at her.",
        "EXTREME CLOSE-UP INSERT: Nadia's fingers tighten around the cold teacup.",
        [line("nadia", "Sin, duduk dulu.", "Sin, sit down first."),
         line("nadia", "Semalam kamu kenapa? Pulang buru-buru, langsung masuk kamar.", "What happened last night? You rushed home and went straight to your room."),
         line("sinta", "Gapapa, Mbak. Aku cuma ngantuk.", "I'm fine, Mbak. I'm just sleepy.")]),
      S("scene-2", "Scene 2 — Nadia presses Sinta", "Dining room / kitchen, home", "Morning", ["nadia", "sinta"],
        "Nadia stands and follows Sinta into the kitchen.",
        "EXTREME CLOSE-UP INSERT: Sinta's hand stops stirring the tea mid-circle.",
        [line("nadia", "Ngantuk? Mata kamu sembap gitu.", "Sleepy? Your eyes are puffy."),
         line("sinta", "Mbak, beneran gapapa.", "Mbak, really, I'm fine."),
         line("nadia", "Sin, aku ini mbakmu. Kalau ada apa-apa, cerita sama aku.", "Sin, I am your mbak. If something is wrong, tell me.")]),
      S("scene-3", "Scene 3 — Fajar comes in", "Dining room, home", "Morning", ["fajar", "nadia", "sinta"],
        "Fajar walks in from the bedroom, still straightening his dark polo shirt. Sinta looks down. Nadia stares at Fajar.",
        "EXTREME CLOSE-UP INSERT: Fajar's fingers fumble with the collar of his dark polo.",
        [line("fajar", "Pagi...", "Morning..."),
         line("nadia", "Mas, Sinta kenapa sih? Kemarin di mobil ada apa?", "Mas, what is wrong with Sinta? What happened in the car yesterday?"),
         line("fajar", "Nggak ada apa-apa, Nad. Udah, sarapan dulu.", "Nothing, Nad. Come on, eat breakfast first.")]),
      S("scene-4", "Scene 4 — Fajar smiles alone at the office", "Office", "Midday", ["fajar"],
        "Midday at the office. Fajar, in a white shirt and loosened dark tie, stops typing and stares at the empty screen. A small smile appears on its own. He shakes his head softly and goes back to work.",
        "EXTREME CLOSE-UP INSERT: Fajar's fingertip hovers over the keyboard, then stops.",
        []),
      S("scene-5", "Scene 5 — Fajar comes home early", "Terrace, home", "Afternoon", ["fajar", "sinta"],
        "Fajar comes home early and looks for Sinta; they sit on the terrace and chat casually.",
        "EXTREME CLOSE-UP INSERT: two cups of tea on the terrace table, one already half empty.",
        [line("fajar", "Sin, di teras yuk, ngobrol bentar.", "Sin, let's sit on the terrace and talk a bit."),
         line("sinta", "Iya, Mas. Interviewnya tadi lumayan kok.", "Sure, Mas. The interview went quite well."),
         line("sinta", "Makasih ya, Mas, udah nganterin kemarin.", "Thank you, Mas, for driving me yesterday.")]),
      S("scene-6", "Scene 6 — Nadia watches from the window", "Living room, home", "Afternoon", ["nadia", "fajar", "sinta"],
        "Nadia stands behind the living-room window, watching Fajar laugh freely with Sinta on the terrace. Her hand touches the window frame.",
        "EXTREME CLOSE-UP INSERT: Nadia's fingertip leaves a faint mark on the cold window glass.",
        [line("nadia", "Kenapa Mas Fajar... lebih bahagia sama Sinta?", "Why is Mas Fajar... happier with Sinta?")]),
      S("scene-7", "Scene 7 — Nadia pretends to be busy", "Living room, home", "Afternoon", ["nadia", "sinta"],
        "Nadia wipes the same plate over and over, pretending to be busy. Sinta comes in from the terrace.",
        "EXTREME CLOSE-UP INSERT: the same plate, wiped in the same circle for the third time.",
        [line("sinta", "Mbak, Mas Fajar tadi... ceritanya lucu-lucu ya.", "Mbak, Mas Fajar earlier... his stories were so funny."),
         line("nadia", "Iya... dia jarang gitu sama aku.", "Yes... he is rarely like that with me.")]),
      S("scene-8", "Scene 8 — Dinner for three", "Dining room, home", "Evening", ["fajar", "nadia", "sinta"],
        "Evening, at the dining table. Fajar serves food onto Sinta's plate while laughing; Sinta nods cheerfully. Nadia sits across, eating slowly without lifting her head.",
        "EXTREME CLOSE-UP INSERT: a spoonful of food placed on Sinta's plate while Nadia's own plate stays empty.",
        [line("fajar", "Sin, kapan-kapan ngobrol lagi ya.", "Sin, let's talk again sometime."),
         line("sinta", "Iya, Mas. Kapan aja.", "Sure, Mas. Anytime."),
         line("nadia", "Kalian kelihatan akrab banget ya.", "You two look very close.")]),
      S("scene-9", "Scene 9 — Nadia at the mirror", "Bedroom, home", "Night", ["fajar", "nadia"],
        "Fajar takes off his watch and glances at Nadia. Nadia stares at the mirror without really seeing, her hand stopping mid-stroke as she combs her hair.",
        "EXTREME CLOSE-UP INSERT: the comb stops halfway through Nadia's long black hair.",
        [line("fajar", "Nad, kamu kenapa?", "Nad, what is wrong?"),
         line("nadia", "Nggak apa-apa. Capek aja.", "Nothing. Just tired.")]),
      S("scene-10", "Scene 10 — The direct question", "Bedroom, home", "Night", ["fajar", "nadia"],
        "Fajar sits on the edge of the bed, looking at Nadia.",
        "EXTREME CLOSE-UP INSERT: Nadia's wedding ring catching the dim bedroom light.",
        [line("fajar", "Mikir apa?", "What are you thinking about?"),
         line("nadia", "Mas, jujur sama aku. Ada apa antara kamu sama Sinta?", "Mas, be honest with me. What is going on between you and Sinta?"),
         line("fajar", "Nad, nggak ada apa-apa. Kamu kebanyakan mikir.", "Nad, there is nothing. You are overthinking.")]),
      S("scene-11", "Scene 11 — Nadia cannot sleep", "Bedroom, home", "Night", ["nadia", "fajar"],
        "Nadia lies awake staring at the dark ceiling; beside her Fajar is already asleep, his breathing steady. Nadia closes her eyes, then opens them again.",
        "EXTREME CLOSE-UP INSERT: Nadia's eyes opening again in the dark.",
        [line("nadia", "Tujuh tahun... kok rasanya aku makin jauh.", "Seven years... why does it feel like I am getting further away?")]),
      S("scene-12", "Scene 12 — Nadia watches Fajar's back", "Bedroom, home", "Night", ["nadia", "fajar"],
        "Nadia watches Fajar's sleeping back in the dark. Her voice is barely audible, her eyes wet.",
        "EXTREME CLOSE-UP INSERT: Fajar's sleeping back in the dark; Nadia's hand does not reach for him.",
        [line("nadia", "Senyum itu... udah lama bukan buat aku.", "That smile... it has not been for me for a long time.")]),
    ],
    preview: {
      id: "preview",
      title: EPISODE_TEMPLATE.preview.title,
      location: EPISODE_TEMPLATE.preview.location,
      action: "Nadia knocks on Sinta's closed bedroom door.",
      insert: "EXTREME CLOSE-UP INSERT: knuckles pausing on the closed bedroom door.",
      dialogue: [
        line("nadia", "Sinta, kamu gapapa?", "Sinta, are you okay?"),
        line("sinta", "Gapapa Mbak, aku cuma ngantuk.", "I'm fine, Mbak. I'm just sleepy."),
      ],
    },
    draftText: "",
  };
}

export function countWords(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function locationKind(location) {
  const loc = String(location || "").toLowerCase();
  if (/office|kantor/.test(loc)) return "office";
  if (/home|dining|kitchen|living|bedroom|terrace|rumah|ruang|kamar/.test(loc)) return "home";
  return "other";
}

function namesMentioned(text) {
  const found = new Set();
  const lower = String(text || "").toLowerCase();
  for (const c of CHARACTERS) {
    if (new RegExp(`\\b${c.name.toLowerCase()}\\b`).test(lower)) found.add(c.id);
  }
  return found;
}

function splitSentences(text) {
  return String(text || "")
    .split(/(?<=[.!?"])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Match one forbidden phrase in a sentence and describe the finding it is.
 * The match itself is the found text; the caller supplies what the locked
 * sheet expects instead and the one-word fix. Returns null when clean.
 */
function patternHit(sentence, pattern, expected, suggestion, replacement) {
  const m = sentence.match(pattern);
  if (!m) return null;
  return { found: m[0], expected, suggestion, replacement };
}

/**
 * Deterministic Continuity Checker. Pure code, no key, no model.
 * Checks a draft against the locked character sheet.
 *
 * :param draft: {theme?, themeTitle?, scenes?: [...], preview?, draftText?}
 *   A scene is {id, title, location, time, action, insert, dialogue: [{speaker, line}]}.
 * :return: Findings [{id, rule, character, scene, found, expected, suggestion, fix}]
 *   where fix is {search, replacement, target: {kind, scene, lineIndex, field}}.
 *   kind is "dialogue", "action" or "draftText"; field is "action"/"insert" for actions.
 */
export function checkContinuity(draft) {
  const findings = [];
  const counters = {};
  const add = (rule, character, scene, found, expected, suggestion, fix) => {
    const key = `${rule}-${character || "general"}-${scene}`;
    counters[key] = (counters[key] || 0) + 1;
    findings.push({
      id: `${key}-${counters[key]}`,
      rule,
      character: character || null,
      scene,
      found,
      expected,
      suggestion,
      fix,
    });
  };

  // One row per sentence rule, in the order findings are reported. Two kinds:
  // a forbidden-phrase row ({pattern, expected, suggestion, replacement}),
  // where the three texts take the character so they track the locked sheet
  // instead of copying it; and a bespoke row ({check}) for rules no single
  // phrase captures (swapped relationships, heights, ages, self-identification).
  // Adding a rule is adding one row here, not another branch in the checker.
  const SENTENCE_RULES = [
    { rule: "outfit", characters: ["sinta"],
      pattern: /\b(red dress|dress|gown|hijab|high heels)\b/i,
      expected: (c) => c.outfit.home,
      suggestion: (c) => `Sinta never wears a dress or a hijab. Her locked outfit is a ${c.outfit.home}.`,
      replacement: (c) => c.outfit.home },
    { rule: "outfit", characters: ["nadia"],
      pattern: /\b(hijab|red blazer)\b/i,
      expected: (c) => c.outfit.home,
      suggestion: (c) => `Nadia never wears a hijab or a red blazer at home. Her locked home outfit is a ${c.outfit.home}.`,
      replacement: (c) => c.outfit.home },
    { rule: "outfit", characters: ["fajar"], when: (t) => t.locationKind === "home",
      pattern: /\b(tie|dasi|suit|blazer)\b/i,
      expected: (c) => c.outfit.home,
      suggestion: (c) => `At home Fajar wears a ${c.outfit.home}. A tie or a suit belongs to the office.`,
      replacement: () => "dark polo shirt" },
    { rule: "outfit", characters: ["fajar"], when: (t) => t.locationKind === "office",
      pattern: /\bpolo\b/i,
      expected: (c) => c.outfit.office,
      suggestion: () => "At the office Fajar wears a crisp white shirt with a loosened dark tie. A polo shirt is what he wears at home.",
      replacement: () => "white shirt with a loosened dark tie" },
    { rule: "outfit", characters: ["rudi"],
      pattern: /\btie\b/i,
      expected: () => "no tie, light blue shirt with rolled-up sleeves",
      suggestion: () => "Rudi never wears a tie. His locked outfit is a light blue shirt with rolled-up sleeves and no tie.",
      replacement: () => "no tie" },
    { rule: "greeting", characters: ["sinta"],
      pattern: /\bKak\b/i,
      expected: () => "\"Mbak\"",
      suggestion: () => "Sinta calls Nadia \"Mbak\", never \"Kak\".",
      replacement: () => "Mbak" },
    { rule: "relationship",
      check: (s) => {
        const rel = s.match(/\b(Nadia)\b[^.]{0,50}?\bcousin of Sinta\b/i)
          || s.match(/\b(Fajar)\b[^.]{0,50}?\b(husband of Sinta|married to Sinta)\b/i)
          || s.match(/\b(Sinta)\b[^.]{0,50}?\b(wife of Fajar|married to Fajar)\b/i);
        if (!rel) return null;
        return { found: rel[0],
          expected: "Sinta is Nadia's cousin; Fajar is Nadia's husband.",
          suggestion: "The relationship is swapped: Sinta is Nadia's cousin, and Fajar is Nadia's husband, not Sinta's.",
          replacement: "Sinta, Nadia's cousin" };
      } },
    { rule: "physical",
      check: (s, c) => {
        if (!c.heightCm) return null;
        const m = s.match(/(\d{2,3})\s*cm/);
        if (!m || Number(m[1]) === c.heightCm) return null;
        return { found: m[0],
          expected: `${c.heightCm} cm`,
          suggestion: `${c.name} is ${c.heightCm} cm tall in the locked character sheet, not ${m[1]} cm.`,
          replacement: `${c.heightCm} cm` };
      } },
    { rule: "physical",
      check: (s, c) => {
        const ageMatch = s.match(/(\d{2})-year-old|aged (\d{2})|(\d{2}) years old|,\s*(\d{2})\b/);
        if (!ageMatch) return null;
        const age = Number(ageMatch[1] || ageMatch[2] || ageMatch[3] || ageMatch[4]);
        if (age === c.age) return null;
        return { found: ageMatch[0],
          expected: `${c.age} years old`,
          suggestion: `${c.name} is ${c.age} in the locked character sheet, not ${age}.`,
          replacement: `${c.age} years old` };
      } },
    { rule: "physical", characters: ["fajar", "rudi"],
      pattern: /\blong hair\b/i,
      expected: (c) => c.hair,
      suggestion: (c) => `${c.name} has ${c.hair} in the locked character sheet.`,
      replacement: (c) => c.hair },
    { rule: "physical", characters: ["nadia"],
      pattern: /\bshort hair\b/i,
      expected: (c) => c.hair,
      suggestion: (c) => `Nadia has ${c.hair} in the locked character sheet.`,
      replacement: (c) => c.hair },
    { rule: "physical", characters: ["sinta"],
      pattern: /\blong hair past (her|his) shoulders\b/i,
      expected: (c) => c.hair,
      suggestion: (c) => `Sinta has ${c.hair} in the locked character sheet, not long hair past her shoulders.`,
      replacement: (c) => c.hair },
    { rule: "physical",
      pattern: /\b(blonde|blond|brown|red) hair\b/i,
      expected: () => "black hair",
      suggestion: (c) => `${c.name} has black hair in the locked character sheet.`,
      replacement: () => "black hair" },
    { rule: "prop", characters: ["rudi"],
      check: (s) => {
        const m = s.match(/watch[^.]{0,60}?\bright\b/i)
          || s.match(/\bright (wrist|hand)[^.]{0,40}?watch/i);
        if (!m) return null;
        return { found: m[0],
          expected: "black watch on his left wrist",
          suggestion: "Rudi wears his black watch on his left wrist, never the right.",
          replacement: "black watch on his left wrist" };
      } },
    { rule: "relationship",
      check: (s, c) => {
        const selfId = s.match(/\bI am (Fajar|Nadia|Sinta|Rudi)\b/i);
        if (!selfId || selfId[1].toLowerCase() === c.id) return null;
        return { found: selfId[0],
          expected: `the speaker is ${c.name}`,
          suggestion: `The line is spoken by ${c.name}, so it cannot say "I am ${selfId[1]}".`,
          replacement: `I am ${c.name}` };
      } },
  ];

  // Check one sentence of prose against the character rules.
  // `attributed` are the character ids the sentence is about (mentioned names, plus
  // the dialogue speaker when the sentence is a dialogue line). Each character
  // runs every rule in table order, so the findings keep the order the old
  // branch-per-character code produced.
  const checkSentence = (sentence, attributed, scene, target) => {
    for (const charId of attributed) {
      const c = CHARACTER_BY_ID[charId];
      if (!c) continue;
      for (const rule of SENTENCE_RULES) {
        if (rule.characters && !rule.characters.includes(charId)) continue;
        if (rule.when && !rule.when(target)) continue;
        const hit = rule.pattern
          ? patternHit(sentence, rule.pattern, rule.expected(c), rule.suggestion(c), rule.replacement(c))
          : rule.check(sentence, c, target);
        if (!hit) continue;
        add(rule.rule, charId, scene, hit.found, hit.expected, hit.suggestion,
          { search: hit.found, replacement: hit.replacement, target });
      }
    }
  };

  const scanText = (text, scene, targetBase) => {
    for (const sentence of splitSentences(text)) {
      const attributed = namesMentioned(sentence);
      if (targetBase.speaker) attributed.add(targetBase.speaker);
      if (attributed.size) checkSentence(sentence, attributed, scene, targetBase);
    }
  };

  const scanScene = (scene) => {
    const kind = locationKind(scene.location);
    const target = (field) => ({ kind: "action", scene: scene.id, field, locationKind: kind });
    if (scene.action) scanText(scene.action, scene.id, target("action"));
    if (scene.insert) scanText(scene.insert, scene.id, target("insert"));
    (scene.dialogue || []).forEach((d, lineIndex) => {
      const speakerId = String(d.speaker || "").toLowerCase();
      const t = { kind: "dialogue", scene: scene.id, lineIndex, locationKind: kind, speaker: speakerId };
      for (const sentence of splitSentences(d.line)) {
        const attributed = namesMentioned(sentence);
        attributed.add(speakerId);
        if (attributed.size) checkSentence(sentence, attributed, scene.id, t);
      }
      // (e) Dialogue line longer than 12 words.
      const words = countWords(d.line);
      if (words > 12) {
        const first12 = String(d.line).trim().split(/\s+/).slice(0, 12).join(" ");
        add("dialogue-length", speakerId || null, scene.id, d.line,
          "at most 12 words per dialogue line",
          `This line has ${words} words. Dialogue lines are at most 12 words (Zefan Raka style: 5-8 ideal).`,
          { search: d.line, replacement: first12, target: t });
      }
    });
  };

  if (draft.preview) scanScene(draft.preview);
  for (const scene of draft.scenes || []) scanScene(scene);

  // Free-form draft text: each line is one unit; a "NAME:" prefix sets the speaker.
  if (draft.draftText && String(draft.draftText).trim()) {
    const lines = String(draft.draftText).split(/\n+/).map((s) => s.trim()).filter(Boolean);
    lines.forEach((rawLine, lineIndex) => {
      const speakerMatch = rawLine.match(/^([A-Za-z]+)\s*:\s*(.+)$/);
      const speakerId = speakerMatch ? speakerMatch[1].toLowerCase() : null;
      const text = speakerMatch ? speakerMatch[2] : rawLine;
      const t = { kind: "draftText", scene: "draft", lineIndex, locationKind: "other", speaker: speakerId };
      for (const sentence of splitSentences(text)) {
        const attributed = namesMentioned(sentence);
        if (speakerId) attributed.add(speakerId);
        if (attributed.size) checkSentence(sentence, attributed, "draft", t);
      }
      // A spoken line in draft text also gets the length rule.
      if (speakerId && CHARACTER_BY_NAME[speakerId]) {
        const words = countWords(text);
        if (words > 12) {
          const first12 = text.trim().split(/\s+/).slice(0, 12).join(" ");
          add("dialogue-length", speakerId, "draft", text,
            "at most 12 words per dialogue line",
            `This line has ${words} words. Dialogue lines are at most 12 words (Zefan Raka style: 5-8 ideal).`,
            { search: text, replacement: first12, target: t });
        }
      }
    });
  }
  return findings;
}

/**
 * Apply one finding's fix to a draft copy. Pure: returns a new draft object.
 * :return: {ok: true, draft} or {ok: false, reason}.
 */
export function applyFixToDraft(draft, finding) {
  if (!finding || !finding.fix || !finding.fix.target) {
    return { ok: false, reason: "That fix has nothing to apply." };
  }
  const next = JSON.parse(JSON.stringify(draft));
  const { target, search, replacement } = finding.fix;
  const replaceOnce = (text) => {
    if (typeof text !== "string" || !text.includes(search)) return null;
    return text.replace(search, replacement);
  };
  if (target.kind === "draftText") {
    const lines = String(next.draftText || "").split("\n");
    if (target.lineIndex >= lines.length) return { ok: false, reason: "That fix no longer matches the draft." };
    const replaced = replaceOnce(lines[target.lineIndex]);
    if (replaced === null) return { ok: false, reason: "That fix no longer matches the draft." };
    lines[target.lineIndex] = replaced;
    next.draftText = lines.join("\n");
    return { ok: true, draft: next };
  }
  const scenes = target.scene === "preview" ? [next.preview] : (next.scenes || []);
  const scene = scenes.find((s) => s && s.id === target.scene);
  if (!scene) return { ok: false, reason: "That fix no longer matches the draft." };
  if (target.kind === "dialogue") {
    const d = (scene.dialogue || [])[target.lineIndex];
    if (!d) return { ok: false, reason: "That fix no longer matches the draft." };
    const replaced = replaceOnce(d.line);
    if (replaced === null) return { ok: false, reason: "That fix no longer matches the draft." };
    d.line = replaced;
    return { ok: true, draft: next };
  }
  const replaced = replaceOnce(scene[target.field || "action"]);
  if (replaced === null) return { ok: false, reason: "That fix no longer matches the draft." };
  scene[target.field || "action"] = replaced;
  return { ok: true, draft: next };
}

/**
 * Render the current draft as an exportable Markdown outline.
 */
export function buildOutlineMarkdown(draft) {
  const theme = THEMES.find((t) => t.id === draft.theme) || THEMES[0];
  const out = [];
  out.push(`# Episode Outline — ${theme.title}`);
  out.push("");
  out.push(`Logline: ${theme.logline}`);
  out.push(`Hook: ${theme.hook}`);
  out.push(`Conflict: ${theme.conflict}`);
  out.push(`Twist: ${theme.twist}`);
  out.push(`Closing question: ${theme.closingQuestion}`);
  out.push("");
  out.push(`Format: ${EPISODE_TEMPLATE.format} Preview ${EPISODE_TEMPLATE.previewSeconds}s + ${EPISODE_TEMPLATE.sceneCount} scenes x ${EPISODE_TEMPLATE.sceneSeconds}s.`);
  out.push("");
  if (draft.preview) {
    out.push(`## Preview (7s) — ${draft.preview.title || ""}`);
    if (draft.preview.action) out.push(draft.preview.action);
    if (draft.preview.insert) out.push(`_${draft.preview.insert}_`);
    for (const d of draft.preview.dialogue || []) {
      out.push(`${CHARACTER_BY_ID[d.speaker]?.name || d.speaker}: "${d.line}"`);
    }
    out.push("");
  }
  for (const s of draft.scenes || []) {
    out.push(`## ${s.title || s.id} — ${s.location || ""} (${s.time || ""})`);
    if (s.action) out.push(s.action);
    if (s.insert) out.push(`_${s.insert}_`);
    for (const d of s.dialogue || []) {
      out.push(`${CHARACTER_BY_ID[d.speaker]?.name || d.speaker}: "${d.line}"${d.en ? ` — ${d.en}` : ""}`);
    }
    out.push("");
  }
  if (draft.draftText && String(draft.draftText).trim()) {
    out.push("## Draft notes");
    out.push(String(draft.draftText).trim());
    out.push("");
  }
  out.push("---");
  out.push("Made with DramaDesk. Characters follow the locked character sheet; every scene has one extreme close-up insert.");
  return out.join("\n");
}
