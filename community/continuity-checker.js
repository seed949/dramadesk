// DramaDesk Continuity Checker — standalone community component.
// Version 1.0.0. MIT License — see ../LICENSE.
//
// A deterministic, zero-dependency continuity checker for serial-drama
// drafts. Pure code: no DOM, no network, no LLM key. It checks a draft
// (preview + scenes + free-form draft text) against a locked character
// sheet supplied by the caller, and reports every contradiction with a
// one-click fix. Any agentic site can reuse it with its own cast.
//
// Use in the browser (ES module):
//   import { checkContinuity } from "https://seed949.github.io/dramadesk/community/continuity-checker.js";
//   const findings = checkContinuity(myCharacters, myDraft);
// Or with a plain <script> tag: the module also sets
// `globalThis.DramaDeskContinuity` ({ checkContinuity, applyFixToDraft }).
// Use in Node:
//   import { checkContinuity, applyFixToDraft } from "./continuity-checker.js";
//
// Character sheet shape (only id + name are required; every other field
// adds the rules that read it):
//   {
//     id: "sinta", name: "Sinta", age: 25, heightCm: 158,
//     hair: "shoulder-length black hair",
//     outfit: { home: "light blue denim jacket, white T-shirt, jeans and white sneakers" },
//     neverWears: ["red dress", "hijab"],           // phrases that never belong
//     forbiddenInContext: { home: ["tie", "suit"] }, // phrases banned in one place
//     address: { calls: "nadia", use: "Mbak", never: ["Kak"] },
//     props: [{ item: "watch", expected: "black watch on his left wrist", side: "left" }],
//     relationships: { spouse: "nadia", cousin: "nadia" },  // ids of other characters
//   }
//
// Draft shape:
//   { preview?: scene, scenes?: [scene], draftText?: string }
//   scene = { id, title, location, time, action, insert,
//             dialogue: [{ speaker: "<character id>", line: "..." }] }
//   In draftText, a "NAME: ..." line prefix sets the speaker for that line.
//
// Rules (all deterministic, all derived from the sheet):
//   outfit            — a neverWears phrase, or a phrase forbidden in this
//                       location, on a mentioned character.
//   greeting          — a character addresses someone with a forbidden form
//                       (e.g. "Kak" when the sheet says "Mbak").
//   relationship      — a claimed relationship that contradicts the sheet
//                       ("Citra is the wife of Budi"), or a line spoken by
//                       one character that says "I am <another character>".
//   physical          — a wrong height, age, hair length or hair colour.
//   prop              — a signature prop on the wrong side (watch on the
//                       right wrist when the sheet says left).
//   dialogue-length   — a dialogue line over options.maxDialogueWords words
//                       (default 12).
//
// This module is the same engine DramaDesk itself runs: drama-data.js
// delegates its checkContinuity/applyFixToDraft to it, and
// community/continuity-checker.test.mjs proves the two agree finding for
// finding on DramaDesk's own sheet and Episode 9 draft.
//
// One deliberate difference from the first DramaDesk checker: the old
// relationship rule pattern-matched fixed phrases ("Nadia ... cousin of
// Sinta") and flagged even true statements, because "cousin" is symmetric.
// This engine checks the claim against the sheet instead, so a true
// statement ("Citra is the cousin of Ayu") passes and only a genuinely
// swapped relationship is flagged.

export const version = "1.0.0";

const HAIR_COLOURS = ["black", "blonde", "blond", "brown", "red", "grey", "gray", "white", "auburn"];

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countWords(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function locationKind(location) {
  const loc = String(location || "").toLowerCase();
  if (/office|kantor/.test(loc)) return "office";
  if (/home|dining|kitchen|living|bedroom|terrace|rumah|ruang|kamar/.test(loc)) return "home";
  return "other";
}

function splitSentences(text) {
  return String(text || "")
    .split(/(?<=[.!?"])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Find the earliest phrase from `phrases` in a sentence, as a whole word
 * (or whole phrase). Returns { phrase, found, index } or null. Earliest
 * wins, so "red dress" beats "dress" in "wearing a red dress".
 */
function earliestPhraseMatch(sentence, phrases) {
  let best = null;
  for (const phrase of phrases) {
    const m = sentence.match(new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "i"));
    if (!m) continue;
    if (!best || m.index < best.index) best = { phrase, found: m[0], index: m.index };
  }
  return best;
}

function hairColour(hair) {
  const m = String(hair || "").match(new RegExp(`\\b(${HAIR_COLOURS.join("|")})\\b`, "i"));
  return m ? m[1].toLowerCase() : null;
}

function hairLengthKind(hair) {
  const h = String(hair || "").toLowerCase();
  if (/shoulder-length/.test(h)) return "shoulder";
  if (/long[^.]{0,30}past (her|his) shoulders/.test(h)) return "long";
  if (/\bshort\b/.test(h)) return "short";
  return null;
}

/**
 * Deterministic Continuity Checker. Pure code, no key, no model.
 *
 * :param characters: the locked character sheet (see the header comment).
 * :param draft: {theme?, themeTitle?, scenes?: [...], preview?, draftText?}
 * :param options: { maxDialogueWords?: number } (default 12).
 * :return: Findings [{id, rule, character, scene, found, expected,
 *   suggestion, fix}] where fix is {search, replacement,
 *   target: {kind, scene, lineIndex, field}}. kind is "dialogue", "action"
 *   or "draftText"; field is "action"/"insert" for actions.
 */
export function checkContinuity(characters, draft, options = {}) {
  const maxWords = options.maxDialogueWords ?? 12;
  const list = Array.isArray(characters) ? characters : [];
  const byId = Object.fromEntries(list.map((c) => [c.id, c]));
  const byName = Object.fromEntries(list.map((c) => [String(c.name).toLowerCase(), c]));
  const findings = [];
  const counters = {};
  const add = (rule, character, scene, found, expected, suggestion, fix) => {
    const key = `${rule}-${character || "general"}-${scene}`;
    counters[key] = (counters[key] || 0) + 1;
    findings.push({ id: `${key}-${counters[key]}`, rule, character: character || null, scene, found, expected, suggestion, fix });
  };

  function namesMentioned(text) {
    const found = new Set();
    const lower = String(text || "").toLowerCase();
    for (const c of list) {
      if (new RegExp(`\\b${escapeRegExp(String(c.name).toLowerCase())}\\b`).test(lower)) found.add(c.id);
    }
    return found;
  }

  function outfitFor(c, kind) {
    if (!c.outfit) return "";
    return c.outfit[kind] || c.outfit.home || Object.values(c.outfit)[0] || "";
  }

  // Phase 1 rules for one character: outfit, then greeting. These run before
  // the relationship check, matching the order the DramaDesk checker reports.
  function checkOutfitAndGreeting(sentence, c, target) {
    const kind = target.locationKind || "other";
    const expectedOutfit = outfitFor(c, kind);
    const neverList = (c.neverWears || []).map((entry) => (typeof entry === "string" ? { phrase: entry } : entry));
    const neverHit = earliestPhraseMatch(sentence, neverList.map((e) => e.phrase));
    if (neverHit) {
      const entry = neverList.find((e) => e.phrase.toLowerCase() === neverHit.phrase.toLowerCase());
      const expected = entry.expected || expectedOutfit;
      add("outfit", c.id, target.scene, neverHit.found, expected,
        `${c.name} never wears ${neverHit.found}. The locked outfit is ${expected}.`,
        { search: neverHit.found, replacement: entry.replacement || expected, target });
      return;
    }
    const banned = (c.forbiddenInContext && c.forbiddenInContext[kind]) || [];
    const bannedHit = earliestPhraseMatch(sentence, banned);
    if (bannedHit) {
      const place = kind === "home" ? "at home" : kind === "office" ? "at the office" : `in a ${kind} location`;
      add("outfit", c.id, target.scene, bannedHit.found, expectedOutfit,
        `${place} ${c.name} wears ${expectedOutfit}. ${bannedHit.found} does not belong ${place}.`,
        { search: bannedHit.found, replacement: expectedOutfit, target });
      return;
    }
    if (c.address && Array.isArray(c.address.never)) {
      const addressHit = earliestPhraseMatch(sentence, c.address.never);
      if (addressHit) {
        const use = c.address.use || "";
        const calls = c.address.calls ? byId[c.address.calls]?.name || c.address.calls : "them";
        add("greeting", c.id, target.scene, addressHit.found, `"${use}"`,
          `${c.name} calls ${calls} "${use}", never "${addressHit.found}".`,
          { search: addressHit.found, replacement: use, target });
      }
    }
  }

  // Relationship claims in one sentence, checked against the sheet (not
  // against fixed phrases): a claim is true only when the sheet agrees.
  // Runs once per sentence, between the outfit/greeting phase and the
  // physical phase, so finding order stays stable.
  function checkRelationshipClaim(sentence, scene, target) {
    const claims = [];
    const claimPattern = /\b([A-Za-z]+)\b[^.]{0,60}?\b(cousin|husband|wife)\s+of\s+([A-Za-z]+)\b/gi;
    const marriedPattern = /\b([A-Za-z]+)\b[^.]{0,60}?\bmarried to\s+([A-Za-z]+)\b/gi;
    let m;
    while ((m = claimPattern.exec(sentence)) !== null) {
      claims.push({ subject: m[1], relation: m[2].toLowerCase(), object: m[3], found: m[0] });
    }
    while ((m = marriedPattern.exec(sentence)) !== null) {
      claims.push({ subject: m[1], relation: "spouse", object: m[2], found: m[0] });
    }
    for (const claim of claims) {
      const subject = byName[claim.subject.toLowerCase()];
      const object = byName[claim.object.toLowerCase()];
      if (!subject || !object) continue;
      const rel = subject.relationships || {};
      const isTrue = claim.relation === "cousin"
        ? rel.cousin === object.id
        : rel.spouse === object.id;
      if (isTrue) continue;
      const trueParts = [];
      if (rel.spouse && byId[rel.spouse]) trueParts.push(`${subject.name} is married to ${byId[rel.spouse].name}`);
      if (rel.cousin && byId[rel.cousin]) trueParts.push(`${subject.name} is ${byId[rel.cousin].name}'s cousin`);
      const expected = trueParts.length
        ? `${trueParts.join("; ")}.`
        : `${subject.name} has no such relationship in the character sheet.`;
      const relationWord = claim.relation === "spouse" ? "married to" : claim.relation;
      add("relationship", subject.id, scene, claim.found, expected,
        `${subject.name} is not ${object.name}'s ${relationWord}. ${expected}`,
        { search: claim.found, replacement: expected, target });
    }
  }

  // Phase 3 rules for one character: physical facts, signature props, and
  // a line that identifies the speaker as someone else.
  function checkPhysicalPropAndSelfId(sentence, c, target) {
    if (c.heightCm) {
      const m = sentence.match(/(\d{2,3})\s*cm/);
      if (m && Number(m[1]) !== c.heightCm) {
        add("physical", c.id, target.scene, m[0], `${c.heightCm} cm`,
          `${c.name} is ${c.heightCm} cm tall in the locked character sheet, not ${m[1]} cm.`,
          { search: m[0], replacement: `${c.heightCm} cm`, target });
      }
    }
    if (c.age != null) {
      const ageMatch = sentence.match(/(\d{2})-year-old|aged (\d{2})|(\d{2}) years old|,\s*(\d{2})\b/);
      if (ageMatch) {
        const age = Number(ageMatch[1] || ageMatch[2] || ageMatch[3] || ageMatch[4]);
        if (age !== c.age) {
          add("physical", c.id, target.scene, ageMatch[0], `${c.age} years old`,
            `${c.name} is ${c.age} in the locked character sheet, not ${age}.`,
            { search: ageMatch[0], replacement: `${c.age} years old`, target });
        }
      }
    }
    if (c.hair) {
      const length = hairLengthKind(c.hair);
      const lengthRules = {
        short: { pattern: /\blong hair\b/i, phrase: "long hair" },
        long: { pattern: /\bshort hair\b/i, phrase: "short hair" },
        shoulder: { pattern: /\blong hair past (her|his) shoulders\b/i, phrase: "long hair past her shoulders" },
      };
      const lengthRule = lengthRules[length];
      if (lengthRule) {
        const m = sentence.match(lengthRule.pattern);
        if (m) {
          add("physical", c.id, target.scene, m[0], c.hair,
            `${c.name} has ${c.hair} in the locked character sheet.`,
            { search: m[0], replacement: c.hair, target });
        }
      }
      const colour = hairColour(c.hair);
      if (colour) {
        const others = HAIR_COLOURS.filter((col) => col !== colour);
        const m = sentence.match(new RegExp(`\\b(${others.join("|")}) hair\\b`, "i"));
        if (m) {
          add("physical", c.id, target.scene, m[0], `${colour} hair`,
            `${c.name} has ${colour} hair in the locked character sheet.`,
            { search: m[0], replacement: `${colour} hair`, target });
        }
      }
    }
    for (const prop of c.props || []) {
      const wrongSide = prop.side === "left" ? "right" : "left";
      const m = sentence.match(new RegExp(`${escapeRegExp(prop.item)}[^.]{0,60}?\\b${wrongSide}\\b`, "i"))
        || sentence.match(new RegExp(`\\b${wrongSide} (wrist|hand)[^.]{0,40}?${escapeRegExp(prop.item)}`, "i"));
      if (m) {
        add("prop", c.id, target.scene, m[0], prop.expected,
          `${c.name} wears ${prop.expected}, never on the ${wrongSide}.`,
          { search: m[0], replacement: prop.expected, target });
      }
    }
    const selfId = sentence.match(/\bI am ([A-Za-z]+)\b/i);
    if (selfId) {
      const claimed = byName[selfId[1].toLowerCase()];
      if (claimed && claimed.id !== c.id) {
        add("relationship", c.id, target.scene, selfId[0], `the speaker is ${c.name}`,
          `The line is spoken by ${c.name}, so it cannot say "I am ${selfId[1]}".`,
          { search: selfId[0], replacement: `I am ${c.name}`, target });
      }
    }
  }

  // Check one sentence of prose. `attributed` are the character ids the
  // sentence is about (mentioned names, plus the dialogue speaker).
  const checkSentence = (sentence, attributed, scene, target) => {
    for (const charId of attributed) {
      const c = byId[charId];
      if (!c) continue;
      checkOutfitAndGreeting(sentence, c, target);
    }
    checkRelationshipClaim(sentence, scene, target);
    for (const charId of attributed) {
      const c = byId[charId];
      if (!c) continue;
      checkPhysicalPropAndSelfId(sentence, c, target);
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
      const words = countWords(d.line);
      if (words > maxWords) {
        const firstWords = String(d.line).trim().split(/\s+/).slice(0, maxWords).join(" ");
        add("dialogue-length", speakerId || null, scene.id, d.line,
          `at most ${maxWords} words per dialogue line`,
          `This line has ${words} words. Dialogue lines are at most ${maxWords} words.`,
          { search: d.line, replacement: firstWords, target: t });
      }
    });
  };

  if (!draft || typeof draft !== "object") return findings;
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
      if (speakerId && byName[speakerId]) {
        const words = countWords(text);
        if (words > maxWords) {
          const firstWords = text.trim().split(/\s+/).slice(0, maxWords).join(" ");
          add("dialogue-length", speakerId, "draft", text,
            `at most ${maxWords} words per dialogue line`,
            `This line has ${words} words. Dialogue lines are at most ${maxWords} words.`,
            { search: text, replacement: firstWords, target: t });
        }
      }
    });
  }
  return findings;
}

/**
 * Create a checker bound to one character sheet.
 *   const check = createChecker(myCharacters);
 *   const findings = check(myDraft);
 */
export function createChecker(characters, options = {}) {
  return (draft) => checkContinuity(characters, draft, options);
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

export const ContinuityChecker = { version, checkContinuity, applyFixToDraft, createChecker };

// Plain <script> use: window.DramaDeskContinuity / globalThis.DramaDeskContinuity.
if (typeof globalThis !== "undefined") globalThis.DramaDeskContinuity = ContinuityChecker;
