# Community component — DramaDesk Continuity Checker

A deterministic, zero-dependency continuity checker for serial-drama drafts,
as a single file any site can drop in. MIT License — see `../LICENSE`.

**Live demo (no key, nothing is sent anywhere):**
https://seed949.github.io/dramadesk/community/

**Badge** (one line, links to the demo):

```html
<a href="https://seed949.github.io/dramadesk/community/"><img src="https://seed949.github.io/dramadesk/community/badge.svg" alt="continuity checked — DramaDesk"></a>
```

## Why it exists

Keeping characters consistent across episodes is the #1 pain of serial-drama
creators: one slip (a hijab that was never worn, a name swapped, a watch on
the wrong wrist) and viewers comment immediately. DramaDesk checks every
draft against the locked character sheet with plain code — no model, no key —
and this component is that exact engine, extracted so other agentic sites can
use it with their own cast. DramaDesk itself runs on it: `drama-data.js`
delegates its `checkContinuity`/`applyFixToDraft` to this file, and the tests
below prove the two agree finding for finding.

## Use it

Copy `continuity-checker.js` into your site, or load it from this site:

```html
<script type="module">
  import { checkContinuity, applyFixToDraft } from "https://seed949.github.io/dramadesk/community/continuity-checker.js";
</script>
```

Browser (ES module) and Node (`import ... from "./continuity-checker.js"`)
both work. A plain `<script>` tag also sets `globalThis.DramaDeskContinuity`
(`{ checkContinuity, applyFixToDraft, createChecker, version }`).

```js
import { checkContinuity, applyFixToDraft } from "./continuity-checker.js";

const characters = [
  {
    id: "sinta", name: "Sinta", age: 25, heightCm: 158,
    hair: "shoulder-length black hair",
    outfit: { home: "light blue denim jacket, white T-shirt, jeans and white sneakers" },
    neverWears: ["red dress", "hijab"],
    address: { calls: "nadia", use: "Mbak", never: ["Kak"] },
    relationships: { cousin: "nadia" },
  },
  // ... the rest of the cast
];

const draft = {
  scenes: [
    { id: "scene-1", title: "Scene 1", location: "Dining room, home", time: "Morning",
      action: "Sinta walks in wearing a red dress.", insert: "",
      dialogue: [{ speaker: "sinta", line: "Kak, are you okay?" }] },
  ],
  draftText: "",
};

const findings = checkContinuity(characters, draft);
// [{ id, rule: "outfit", character: "sinta", scene: "scene-1",
//    found: "red dress",
//    expected: "light blue denim jacket, white T-shirt, jeans and white sneakers",
//    suggestion: "Sinta never wears red dress. ...",
//    fix: { search: "red dress", replacement: "light blue denim ...", target: {...} } },
//  { rule: "greeting", ... }, ...]

const fixed = applyFixToDraft(draft, findings[0]); // { ok: true, draft } — input unchanged
```

`createChecker(characters, options)` returns a checker bound to one sheet:
`const check = createChecker(myCharacters); check(myDraft);`

## Character sheet shape

Only `id` + `name` are required; every other field adds the rules that read it.

| Field | What it adds |
|---|---|
| `age`, `heightCm` | Flags a wrong age / height ("180 cm" when the sheet says 175). |
| `hair` (e.g. "short neat black hair") | Flags a wrong length ("long hair" on a short-haired character) and a wrong colour ("blonde hair" when the sheet says black). |
| `outfit` (`{ home: "...", office: "..." }`) | Supplies the `expected` text for outfit findings, per location. |
| `neverWears` (strings, or `{ phrase, expected, replacement }`) | Flags phrases that never belong on this character. |
| `forbiddenInContext` (`{ home: ["tie"], office: ["polo"] }`) | Flags phrases banned in one location kind (`home` / `office` / `other`, from the scene's location text). |
| `address` (`{ calls: "<id>", use: "Mbak", never: ["Kak"] }`) | Flags a forbidden form of address. |
| `props` (`[{ item: "watch", expected: "black watch on his left wrist", side: "left" }]`) | Flags a signature prop on the wrong side. |
| `relationships` (`{ spouse: "<id>", cousin: "<id>" }`) | Flags a claimed relationship that contradicts the sheet. Claims are checked against the sheet, so a true statement passes. |

## Draft shape

```js
{ preview?: scene, scenes?: [scene], draftText?: string }
scene = { id, title, location, time, action, insert,
          dialogue: [{ speaker: "<character id>", line: "..." }] }
```

In `draftText`, a `NAME: ...` line prefix sets the speaker for that line.
Dialogue lines over `options.maxDialogueWords` words (default 12) are
flagged as `dialogue-length`, with a fix that keeps the first 12 words.

## Rules

`outfit`, `greeting`, `relationship`, `physical`, `prop`, `dialogue-length`.
Every finding carries a `fix` (`{ search, replacement, target }`) that
`applyFixToDraft` applies to a copy of the draft. Findings are deterministic:
the same sheet + draft always gives the same findings, in the same order.

One deliberate difference from DramaDesk's first checker: the old
relationship rule pattern-matched fixed phrases and flagged even true
statements ("Nadia is the cousin of Sinta" — cousin is symmetric). This
engine checks the claim against the sheet, so only a genuinely swapped
relationship is flagged.

## Tests

```shell
# From the dramadesk repo root — 11 component tests (differential tests
# against drama-data.js + generic-sheet tests), plus the 29 studio tests:
node --test "community/*.test.mjs" "tests/*.test.mjs"
```
