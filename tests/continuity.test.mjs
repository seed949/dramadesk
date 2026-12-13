// Continuity Checker tests for DramaDesk.
// Run: node --test "tests/continuity.test.mjs"
// These tests use the real page code and the real checker, with no LLM and no key:
// the checker is plain code, so the zero-key mode is the normal mode.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";
import {
  defaultDraft,
  checkContinuity,
  applyFixToDraft,
} from "../drama-data.js";

const BASE = "http://localhost:8080";
const VIOLATING_DRAFT = "Scene 1 — Dining room, morning. Sinta walks in wearing a red dress.\n"
  + "SINTA: \"Kak, are you angry with me because I stayed out so late last night without telling you anything at all?\"";

globalThis.document = StubDocument.fromHtml(await readFile(new URL("../index.html", import.meta.url), "utf8"), `${BASE}/`);
globalThis.Option = StubOption;
const { registerActions } = await import("../site-actions.js");

async function registry() {
  const reg = new ActionRegistry();
  await registerActions({ register: reg.register.bind(reg, { base: BASE, network: "dramadesk" }) });
  return reg;
}

function ref(reg, name) {
  for (const entry of reg.catalog({ base: BASE, network: "dramadesk" })) {
    if (entry.name === name) return entry.ref;
  }
  throw new Error(`Action ${name} is not registered.`);
}

async function callAction(reg, name, args) {
  const plan = reg.prepare({ kind: "action", action: ref(reg, name), arguments: args });
  const receipts = await reg.execute(plan, async () => true, "test-call");
  assert.equal(receipts[0].status, "succeeded", `website_${name} did not succeed.`);
  return receipts[0].result;
}

async function readState(reg) {
  return callAction(reg, "get_episode_structure", {});
}

function draftWithScene(scene) {
  return { theme: "after-confession", scenes: [scene], draftText: "" };
}

function scene(id, location, action, dialogue = []) {
  return { id, title: id, location, time: "Morning", action, insert: "", dialogue };
}

test("a red dress on Sinta is flagged as an outfit violation with the locked outfit", () => {
  const findings = checkContinuity({ scenes: [], draftText: "Sinta walks in wearing a red dress." });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "outfit");
  assert.equal(findings[0].character, "sinta");
  assert.equal(findings[0].found, "red dress");
  assert.equal(findings[0].expected, "light blue denim jacket, white T-shirt, jeans and white sneakers");
  assert.equal(findings[0].fix.replacement, "light blue denim jacket, white T-shirt, jeans and white sneakers");
});

test("\"Kak\" from Sinta to Nadia is flagged with Mbak as the expected address", () => {
  const findings = checkContinuity({ scenes: [], draftText: "SINTA: \"Kak, are you okay?\"" });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "greeting");
  assert.equal(findings[0].character, "sinta");
  assert.equal(findings[0].found, "Kak");
  assert.equal(findings[0].expected, "\"Mbak\"");
  assert.equal(findings[0].fix.replacement, "Mbak");
});

test("a 15-word dialogue line is flagged as too long", () => {
  const line = "Kak, are you angry with me because I stayed out late last night without telling";
  assert.equal(line.split(/\s+/).length, 15);
  const findings = checkContinuity({
    scenes: [scene("scene-1", "Dining room, home", "", [{ speaker: "sinta", line }])],
    draftText: "",
  });
  // The line also contains "Kak", so two findings: greeting + length. The length one is required.
  const length = findings.find((f) => f.rule === "dialogue-length");
  assert.ok(length, `No dialogue-length finding in ${JSON.stringify(findings)}`);
  assert.equal(length.character, "sinta");
  assert.equal(length.scene, "scene-1");
  assert.equal(length.expected, "at most 12 words per dialogue line");
  assert.equal(length.fix.replacement.split(/\s+/).length, 12);
});

test("the clean Episode 9 draft has zero findings", () => {
  assert.deepEqual(checkContinuity(defaultDraft("after-confession")), []);
});

test("a tie on Fajar at home, a watch on Rudi's right wrist, and a wrong height are flagged", () => {
  const findings = checkContinuity({
    scenes: [
      scene("scene-1", "Dining room, home", "Fajar walks in wearing a suit and a tie.", []),
      scene("scene-2", "Cafe", "Rudi checks the black watch on his right wrist and laughs.", []),
      scene("scene-3", "Dining room, home", "Nadia looks up at Fajar, who is 180 cm tall.", []),
    ],
    draftText: "",
  });
  const byRule = Object.fromEntries(findings.map((f) => [f.rule + ":" + f.character, f]));
  assert.ok(byRule["outfit:fajar"], `No Fajar outfit finding in ${JSON.stringify(findings)}`);
  assert.equal(byRule["outfit:fajar"].expected, "dark polo shirt and dark trousers");
  assert.ok(byRule["prop:rudi"], `No Rudi prop finding in ${JSON.stringify(findings)}`);
  assert.equal(byRule["prop:rudi"].expected, "black watch on his left wrist");
  assert.ok(byRule["physical:nadia"] || byRule["physical:fajar"], `No height finding in ${JSON.stringify(findings)}`);
  const height = byRule["physical:fajar"];
  assert.ok(height, "The 180 cm height was not attributed to Fajar.");
  assert.equal(height.expected, "175 cm");
});

test("a hijab on Nadia is flagged", () => {
  const findings = checkContinuity({ scenes: [], draftText: "Nadia adjusts her hijab before dinner." });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, "outfit");
  assert.equal(findings[0].character, "nadia");
  assert.equal(findings[0].expected, "simple plain cream blouse and a long simple grey skirt");
});

test("check_continuity with draft_text leaves the page state unchanged", async () => {
  const reg = await registry();
  const before = await readState(reg);
  const snapshot = document.snapshot();
  const result = await callAction(reg, "check_continuity", { draft_text: VIOLATING_DRAFT });
  assert.equal(result.ok, true);
  assert.equal(result.findings.length, 3);
  assert.deepEqual(result.findings.map((f) => f.rule), ["outfit", "greeting", "dialogue-length"]);
  assert.deepEqual(await readState(reg), before);
  assert.deepEqual(document.snapshot(), snapshot);
});

test("preview_fix is read-only and shows the before and after text", async () => {
  const reg = await registry();
  await callAction(reg, "update_draft", { draft_text: VIOLATING_DRAFT });
  await callAction(reg, "check_continuity", {});
  const state = await readState(reg);
  const snapshot = document.snapshot();
  const fix = state.findings.find((f) => f.rule === "outfit");
  const preview = await callAction(reg, "preview_fix", { fix_id: fix.id });
  assert.equal(preview.ok, true);
  assert.equal(preview.applicable, true);
  assert.equal(preview.before, "red dress");
  assert.equal(preview.after, "light blue denim jacket, white T-shirt, jeans and white sneakers");
  assert.deepEqual(await readState(reg), state);
  assert.deepEqual(document.snapshot(), snapshot);
});

test("apply_fix refuses a stale version and changes nothing", async () => {
  const reg = await registry();
  await callAction(reg, "update_draft", { draft_text: VIOLATING_DRAFT });
  await callAction(reg, "check_continuity", {});
  const state = await readState(reg);
  const before = document.snapshot();
  const fixId = state.findings[0].id;
  const stale = await callAction(reg, "apply_fix", { fix_id: fixId, expectedVersion: state.version + 1 });
  assert.equal(stale.ok, false);
  assert.match(stale.reason, /changed since it was read/);
  const older = await callAction(reg, "apply_fix", { fix_id: fixId, expectedVersion: state.version - 1 });
  assert.equal(older.ok, false);
  assert.deepEqual(document.snapshot(), before);
});

test("apply_fix applies the fix, bumps the version, and leaves fewer findings", async () => {
  const reg = await registry();
  await callAction(reg, "update_draft", { draft_text: VIOLATING_DRAFT });
  await callAction(reg, "check_continuity", {});
  const state = await readState(reg);
  const fix = state.findings.find((f) => f.rule === "greeting");
  const result = await callAction(reg, "apply_fix", { fix_id: fix.id, expectedVersion: state.version });
  assert.equal(result.ok, true);
  assert.equal(result.version, state.version + 1);
  assert.equal(result.findingsLeft, state.findings.length - 1);
  const after = await readState(reg);
  assert.ok(after.draftText.includes("Mbak, are you angry"));
  assert.ok(!after.draftText.includes("Kak, are you angry"));
});

test("zero-key mode: the checker runs through the actions with no model at all", async () => {
  // No ScriptedModel, no runAgent, no key anywhere in this file: the action call
  // below is pure code. If the checker needed a model, this could not return findings.
  const reg = await registry();
  const result = await callAction(reg, "check_continuity", { draft_text: VIOLATING_DRAFT });
  assert.equal(result.findings.length, 3);
  // Reset the shared page to a clean draft first: earlier tests in this file left
  // violating draft text on the page.
  await callAction(reg, "update_draft", { draft_text: "Scene 1 — Dining room, morning. Nadia waits with cold tea." });
  const clean = await callAction(reg, "check_continuity", {});
  assert.equal(clean.findings.length, 0, "The current draft must be clean.");
});

test("the bridge shares the four reads with any caller, and its check needs no page", async () => {
  const loaded = await import("../bridge/bridge-actions.js");
  const definitions = [];
  await loaded.registerActions({ register: definitions.push.bind(definitions) });
  assert.deepEqual(definitions.map((d) => d.name), [
    "get_episode_structure",
    "get_character_sheet",
    "get_beat_library",
    "check_continuity",
  ]);
  for (const definition of definitions) {
    assert.equal(definition.effect, "read");
    assert.equal(definition.availability, "bridge");
    assert.deepEqual(definition.callerOrigins, ["*"]);
  }
  const byName = Object.fromEntries(definitions.map((d) => [d.name, d]));
  const sheet = byName.get_character_sheet.execute({ character: "sinta" });
  assert.equal(sheet.characters.length, 1);
  assert.equal(sheet.characters[0].name, "Sinta");
  assert.match(sheet.characters[0].lockedBlock, /calls Nadia "Mbak"/);
  const checked = byName.check_continuity.execute({ draft_text: VIOLATING_DRAFT });
  assert.equal(checked.findings.length, 3);
  const clean = byName.check_continuity.execute({});
  assert.equal(clean.findings.length, 0);
  // Applying a bridge finding to a fresh draft works with the same pure code.
  const applied = applyFixToDraft(
    { scenes: [], draftText: VIOLATING_DRAFT },
    checked.findings[0],
  );
  assert.equal(applied.ok, true);
  assert.ok(!applied.draft.draftText.includes("red dress"));
});

test("character cards never print undefined for a missing outfit context", async () => {
  const { App } = await import("../script.js");
  const app = new App();
  app.renderCharacters();
  const text = app.characterSheets.children
    .flatMap((card) => card.children.map((node) => node.textContent))
    .join("\n");
  assert.ok(!text.includes("undefined"), text);
  assert.match(text, /Nadia[\s\S]*Out: modest soft-coloured dress/);
  assert.match(text, /Fajar[\s\S]*At work: crisp white office shirt/);
});
