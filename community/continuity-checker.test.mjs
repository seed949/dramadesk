// Tests for the standalone community Continuity Checker.
// Run: node --test "community/continuity-checker.test.mjs"
// The checker is pure code (no DOM, no network, no key) and takes any
// character sheet, so other agentic sites can reuse it with their own cast.
// Two kinds of tests here:
//   1. Differential: with DramaDesk's own sheet, the generic checker must
//      report the same (rule, character, scene, found, expected) findings as
//      the production checker in drama-data.js.
//   2. Generic: with a fresh fictional sheet, the rules work from the sheet
//      alone, with no DramaDesk names anywhere in the checker.
import assert from "node:assert/strict";
import test from "node:test";
import {
  checkContinuity,
  applyFixToDraft,
} from "./continuity-checker.js";
import {
  GENERIC_CHARACTERS,
  defaultDraft,
  checkContinuity as dramaDeskCheck,
} from "../drama-data.js";

// DramaDesk's sheet, in the generic shape, is the single source of truth:
// drama-data.js exports it (GENERIC_CHARACTERS) and its own checkContinuity
// delegates to this component, so the differential tests below prove the
// component and the production checker are the same engine.
const GENERIC = GENERIC_CHARACTERS;

function tuple(f) {
  return [f.rule, f.character, f.scene, f.found, f.expected];
}

function assertSameFindings(genericFindings, dramaDeskFindings, label) {
  assert.deepEqual(
    genericFindings.map(tuple),
    dramaDeskFindings.map(tuple),
    `${label}: generic findings differ from drama-data.js`,
  );
}

test("differential: the clean Episode 9 draft has zero findings in both checkers", () => {
  const draft = defaultDraft("after-confession");
  assert.deepEqual(checkContinuity(GENERIC, draft), []);
  assert.deepEqual(dramaDeskCheck(draft), []);
});

test("differential: red dress + Kak + long line in draft text", () => {
  const draft = {
    scenes: [],
    draftText: "Scene 1 — Dining room, morning. Sinta walks in wearing a red dress.\n"
      + "SINTA: \"Kak, are you angry with me because I stayed out so late last night without telling you anything at all?\"",
  };
  const generic = checkContinuity(GENERIC, draft);
  const production = dramaDeskCheck(draft);
  assert.equal(generic.length, 3);
  assertSameFindings(generic, production, "violating draft text");
});

test("differential: tie at home, watch on the wrong wrist, wrong height", () => {
  const scene = (id, location, action) => ({ id, title: id, location, time: "Morning", action, insert: "", dialogue: [] });
  const draft = {
    scenes: [
      scene("scene-1", "Dining room, home", "Fajar walks in wearing a suit and a tie."),
      scene("scene-2", "Cafe", "Rudi checks the black watch on his right wrist and laughs."),
      scene("scene-3", "Dining room, home", "Nadia looks up at Fajar, who is 180 cm tall."),
    ],
    draftText: "",
  };
  const generic = checkContinuity(GENERIC, draft);
  const production = dramaDeskCheck(draft);
  assertSameFindings(generic, production, "scene violations");
});

test("differential: hijab on Nadia, polo at the office, short hair on Nadia", () => {
  const drafts = [
    { scenes: [], draftText: "Nadia adjusts her hijab before dinner." },
    { scenes: [{ id: "scene-1", title: "scene-1", location: "Office", time: "Midday", action: "Fajar types in his polo shirt.", insert: "", dialogue: [] }], draftText: "" },
    { scenes: [], draftText: "Nadia brushes her short hair in the mirror." },
  ];
  for (const draft of drafts) {
    assertSameFindings(checkContinuity(GENERIC, draft), dramaDeskCheck(draft), JSON.stringify(draft));
  }
});

test("generic sheet: a fresh cast is checked from its own sheet alone", () => {
  const cast = [
    {
      id: "budi", name: "Budi", age: 40, heightCm: 170,
      hair: "short black hair",
      outfit: { home: "grey T-shirt and shorts", office: "batik shirt and dark trousers" },
      neverWears: ["leather jacket"],
      relationships: { spouse: "ayu" },
    },
    {
      id: "ayu", name: "Ayu", age: 38, heightCm: 162,
      hair: "long black hair past her shoulders",
      outfit: { home: "floral dress" },
      address: { calls: "budi", use: "Mas", never: ["Bang"] },
      relationships: { spouse: "budi" },
    },
  ];
  const draft = {
    scenes: [
      { id: "scene-1", title: "scene-1", location: "Living room, home", time: "Evening", action: "Budi comes home in a leather jacket.", insert: "", dialogue: [] },
      { id: "scene-2", title: "scene-2", location: "Living room, home", time: "Evening", action: "Ayu looks up at Budi, who is 180 cm tall.", insert: "", dialogue: [{ speaker: "ayu", line: "Bang, why are you home so late tonight without calling me first at all?" }] },
    ],
    draftText: "Budi is 45 years old today.",
  };
  const findings = checkContinuity(cast, draft);
  const byKey = Object.fromEntries(findings.map((f) => [`${f.rule}:${f.character}`, f]));
  assert.ok(byKey["outfit:budi"], `No Budi outfit finding in ${JSON.stringify(findings)}`);
  assert.equal(byKey["outfit:budi"].found, "leather jacket");
  const height = findings.find((f) => f.rule === "physical" && f.character === "budi" && f.scene === "scene-2");
  assert.ok(height, `No Budi height finding in ${JSON.stringify(findings)}`);
  assert.equal(height.expected, "170 cm");
  const age = findings.find((f) => f.rule === "physical" && f.character === "budi" && f.scene === "draft");
  assert.ok(age, "The wrong age in draft text was not flagged.");
  assert.equal(age.expected, "40 years old");
  assert.ok(byKey["greeting:ayu"], `No Ayu greeting finding in ${JSON.stringify(findings)}`);
  assert.equal(byKey["greeting:ayu"].fix.replacement, "Mas");
  assert.ok(byKey["dialogue-length:ayu"], `No Ayu length finding in ${JSON.stringify(findings)}`);
});

test("generic sheet: a swapped relationship is flagged, a true one is not", () => {
  const cast = [
    { id: "budi", name: "Budi", age: 40, relationships: { spouse: "ayu" } },
    { id: "ayu", name: "Ayu", age: 38, relationships: { spouse: "budi", cousin: "citra" } },
    { id: "citra", name: "Citra", age: 24, relationships: { cousin: "ayu" } },
  ];
  const swapped = checkContinuity(cast, { scenes: [], draftText: "Citra is the wife of Budi." });
  assert.equal(swapped.length, 1);
  assert.equal(swapped[0].rule, "relationship");
  assert.equal(swapped[0].character, "citra");
  const clean = checkContinuity(cast, { scenes: [], draftText: "Citra is the cousin of Ayu. Budi is the husband of Ayu." });
  assert.deepEqual(clean, []);
});

test("generic sheet: self-identification by the wrong speaker is flagged", () => {
  const cast = [
    { id: "budi", name: "Budi", age: 40 },
    { id: "ayu", name: "Ayu", age: 38 },
  ];
  const findings = checkContinuity(cast, {
    scenes: [{ id: "scene-1", title: "scene-1", location: "Home", time: "Night", action: "", insert: "", dialogue: [{ speaker: "ayu", line: "I am Budi, and I am tired." }] }],
    draftText: "",
  });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "relationship");
  assert.equal(findings[0].character, "ayu");
  assert.equal(findings[0].fix.replacement, "I am Ayu");
});

test("generic sheet: a watch on the wrong wrist is flagged from the prop entry", () => {
  const cast = [
    { id: "rudi", name: "Rudi", age: 34, props: [{ item: "watch", expected: "black watch on his left wrist", side: "left" }] },
  ];
  const findings = checkContinuity(cast, { scenes: [], draftText: "Rudi checks the watch on his right wrist." });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "prop");
  assert.equal(findings[0].expected, "black watch on his left wrist");
  const clean = checkContinuity(cast, { scenes: [], draftText: "Rudi checks the watch on his left wrist." });
  assert.deepEqual(clean, []);
});

test("applyFixToDraft applies a generic finding and returns a new draft", () => {
  const draft = { scenes: [], draftText: "Sinta walks in wearing a red dress." };
  const findings = checkContinuity(GENERIC, draft);
  assert.equal(findings.length, 1);
  const applied = applyFixToDraft(draft, findings[0]);
  assert.equal(applied.ok, true);
  assert.equal(applied.draft.draftText, "Sinta walks in wearing a light blue denim jacket, white T-shirt, jeans and white sneakers.");
  assert.equal(draft.draftText, "Sinta walks in wearing a red dress.", "The input draft must not be mutated.");
  const again = checkContinuity(GENERIC, applied.draft);
  assert.deepEqual(again, []);
});

test("options.maxDialogueWords overrides the 12-word limit", () => {
  const line = "Budi, please tell me the truth about what happened yesterday at the office.";
  assert.equal(line.split(/\s+/).length, 13);
  const draft = {
    scenes: [{ id: "scene-1", title: "scene-1", location: "Home", time: "Night", action: "", insert: "", dialogue: [{ speaker: "budi", line }] }],
    draftText: "",
  };
  const cast = [{ id: "budi", name: "Budi", age: 40 }];
  assert.equal(checkContinuity(cast, draft).length, 1);
  assert.deepEqual(checkContinuity(cast, draft, { maxDialogueWords: 20 }), []);
});

test("the module needs no DOM, network or key: it imports cleanly in plain Node", () => {
  // If this file loaded, the import already proved it. This test pins the
  // public surface other sites depend on.
  assert.equal(typeof checkContinuity, "function");
  assert.equal(typeof applyFixToDraft, "function");
});
