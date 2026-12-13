// DramaDesk page: episode studio for 60-second Indonesian family dramas.
// The page's own buttons and the assistant (site-actions.js and site.js) call the
// same methods on App.page, so both follow one set of rules. Operations check their
// whole input first, refuse by returning {ok: false, reason, field} and change
// nothing then. Focus moves stay in the page's own handlers, so the assistant never
// moves focus or erases what the visitor typed.
import {
  CHARACTERS,
  CHARACTER_BY_ID,
  BEATS,
  EPISODE_TEMPLATE,
  THEMES,
  PARTNER,
  defaultDraft,
  checkContinuity,
  applyFixToDraft,
  buildOutlineMarkdown,
  countWords,
} from "./drama-data.js";

/**
 * Runs the DramaDesk page and keeps its state in page memory.
 * One instance, App.page, exists per page.
 */
export class App {
  /**
   * The page object that the page, site-actions.js and site.js share. Set once below.
   */
  static page = null;

  static MAX_DRAFT_TEXT = 20000;
  static MAX_FIELD = 5000;

  /**
   * Find the page's elements and start with the Episode 9 draft.
   */
  constructor() {
    this.version = 0;
    this.theme = "after-confession";
    this.draft = defaultDraft("after-confession");
    this.findings = [];
    this.themeSelect = document.querySelector("#theme-select");
    this.themeLogline = document.querySelector("#theme-logline");
    this.structureList = document.querySelector("#structure-list");
    this.dialoguePanels = document.querySelector("#dialogue-panels");
    this.characterSheets = document.querySelector("#character-sheets");
    this.beatLibrary = document.querySelector("#beat-library");
    this.continuityStatus = document.querySelector("#continuity-status");
    this.continuityResults = document.querySelector("#continuity-results");
    this.draftText = document.querySelector("#draft-text");
    this.draftStatus = document.querySelector("#draft-status");
    this.outlineOutput = document.querySelector("#outline-output");
  }

  /**
   * Build a refusal: nothing changed, and the reason says what to fix.
   */
  static refusal(reason, field) {
    return { ok: false, reason, field };
  }

  /**
   * Copy plain JSON data, so callers get their own object and cannot mutate
   * the page's state through the returned value.
   */
  static deepCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /**
   * Collapse the white space in page text, as a reader sees it.
   */
  static plain(text) {
    return String(text).replace(/\s+/g, " ").trim();
  }

  /**
   * Create an element with optional text and class. textContent keeps visitor input as data.
   */
  static element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  /**
   * Create a button with a click handler.
   */
  static button(text, handler) {
    const node = App.element("button", text);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  /**
   * Connect the buttons and render every panel.
   */
  start() {
    document.querySelector("#theme-apply").addEventListener("click", () => {
      const result = this.setTheme(this.themeSelect.value);
      this.themeLogline.textContent = result.ok ? this.themeLoglineText() : result.reason;
    });
    document.querySelector("#run-check").addEventListener("click", () => {
      const result = this.runContinuityCheck();
      this.continuityStatus.textContent = result.ok
        ? `${result.findings.length} continuity finding(s).`
        : result.reason;
    });
    document.querySelector("#draft-save").addEventListener("click", () => {
      const result = this.updateDraft(this.draftText.value);
      this.draftStatus.textContent = result.ok
        ? "Draft text saved. Run the continuity check again."
        : result.reason;
    });
    document.querySelector("#export-download").addEventListener("click", () => this.downloadOutline());
    document.querySelector("#export-copy").addEventListener("click", () => this.copyOutline());
    this.themeSelect.value = this.theme;
    this.themeLogline.textContent = this.themeLoglineText();
    this.draftText.value = this.draft.draftText;
    this.renderAll();
  }

  themeLoglineText() {
    const theme = THEMES.find((t) => t.id === this.theme) || THEMES[0];
    return `${theme.title}: ${theme.logline}`;
  }

  renderAll() {
    this.renderCharacters();
    this.renderBeats();
    this.renderStructure();
    this.renderDialogue();
    this.renderFindings();
    this.renderOutline();
  }

  /**
   * Describe a character's locked outfits, one part per context the sheet
   * actually defines (home, office, out). Contexts with the same outfit
   * collapse into one part, so a missing context never prints "undefined"
   * and an identical outfit is not repeated.
   *
   * :param character: One entry of CHARACTERS.
   * :return: The outfit sentence for the character card.
   */
  static outfitText(character) {
    const labels = { home: "At home", office: "At work", out: "Out" };
    const parts = [];
    for (const [context, label] of Object.entries(labels)) {
      const outfit = character.outfit[context];
      if (outfit && !parts.some((part) => part.outfit === outfit)) {
        parts.push({ label, outfit });
      }
    }
    if (parts.length === 1) return parts[0].outfit;
    return parts.map((part) => `${part.label}: ${part.outfit}.`).join(" ");
  }

  renderCharacters() {
    this.characterSheets.replaceChildren();
    for (const c of CHARACTERS) {
      const card = App.element("article", undefined, "character-card");
      card.append(App.element("h3", `${c.name}, ${c.age} — ${c.role}`));
      const outfit = App.outfitText(c);
      card.append(App.element("p", `${c.heightCm ? `${c.heightCm} cm, ` : ""}${c.build}, ${c.hair}, ${c.face}, ${c.skin}.`));
      card.append(App.element("p", `Locked outfit — ${outfit}`));
      card.append(App.element("p", `Signature prop: ${c.signatureProp}.`));
      card.append(App.element("p", `Traits: ${c.traits.join(", ")}.`));
      if (c.addressNote) card.append(App.element("p", c.addressNote));
      if (c.voice) card.append(App.element("p", `Voice: ${c.voice}.`, "muted"));
      this.characterSheets.append(card);
    }
  }

  renderBeats() {
    this.beatLibrary.replaceChildren();
    for (const beat of BEATS) {
      const card = App.element("article", undefined, "beat-card");
      card.append(App.element("h3", beat.name));
      card.append(App.element("p", `Use: ${beat.when}`));
      card.append(App.element("p", beat.description));
      card.append(App.element("p", beat.example, "muted"));
      this.beatLibrary.append(card);
    }
  }

  renderStructure() {
    this.structureList.replaceChildren();
    const preview = App.element("article", undefined, "scene-card");
    preview.append(App.element("h3", this.draft.preview.title));
    preview.append(App.element("p", `${this.draft.preview.location} — 7 seconds. ${EPISODE_TEMPLATE.preview.description}`, "muted"));
    preview.append(App.element("p", this.draft.preview.action || ""));
    this.structureList.append(preview);
    for (const scene of this.draft.scenes) {
      const card = App.element("article", undefined, "scene-card");
      card.append(App.element("h3", `${scene.title} — 10 seconds`));
      card.append(App.element("p", `${scene.location} • ${scene.time}`, "muted"));
      const actionLabel = App.element("label", "Action");
      const action = document.createElement("textarea");
      action.value = scene.action || "";
      action.rows = 3;
      action.addEventListener("change", () => this.updateSceneField(scene.id, "action", action.value));
      const insertLabel = App.element("label", "Extreme close-up insert");
      const insert = document.createElement("textarea");
      insert.value = scene.insert || "";
      insert.rows = 2;
      insert.addEventListener("change", () => this.updateSceneField(scene.id, "insert", insert.value));
      card.append(actionLabel, action, insertLabel, insert);
      this.structureList.append(card);
    }
  }

  renderDialogue() {
    this.dialoguePanels.replaceChildren();
    const panels = [{ id: "preview", title: this.draft.preview.title, dialogue: this.draft.preview.dialogue }, ...this.draft.scenes];
    for (const scene of panels) {
      const card = App.element("article", undefined, "dialogue-card");
      card.append(App.element("h3", scene.title));
      if (!scene.dialogue || !scene.dialogue.length) {
        card.append(App.element("p", "No dialogue in this scene — a silent beat.", "muted"));
      }
      for (let i = 0; i < (scene.dialogue || []).length; i += 1) {
        const d = scene.dialogue[i];
        const name = CHARACTER_BY_ID[d.speaker]?.name || d.speaker;
        const row = App.element("div", undefined, "dialogue-line");
        row.append(App.element("strong", `${name}: `));
        const input = document.createElement("input");
        input.type = "text";
        input.value = d.line;
        input.setAttribute("aria-label", `Dialogue line by ${name} in ${scene.title}`);
        input.addEventListener("change", () => this.updateDialogueLine(scene.id, i, input.value));
        row.append(input);
        row.append(App.element("span", `${countWords(d.line)} words`, "muted"));
        if (d.en) row.append(App.element("span", d.en, "muted"));
        card.append(row);
      }
      this.dialoguePanels.append(card);
    }
  }

  renderFindings() {
    this.continuityResults.replaceChildren();
    if (!this.findings.length) {
      this.continuityResults.append(App.element("p", "No continuity findings. Run the check to verify the draft.", "muted"));
      return;
    }
    for (const finding of this.findings) {
      const card = App.element("article", undefined, "finding-card");
      card.append(App.element("h3", `${finding.rule} — ${finding.scene}`));
      card.append(App.element("p", `Found: ${finding.found}`));
      card.append(App.element("p", `Expected: ${finding.expected}`));
      card.append(App.element("p", finding.suggestion));
      card.append(App.button("Apply this fix", () => {
        const result = this.applyFix(finding.id, this.version);
        this.continuityStatus.textContent = result.ok
          ? `Fix applied. ${this.findings.length} finding(s) left.`
          : result.reason;
      }));
      this.continuityResults.append(card);
    }
  }

  renderOutline() {
    this.outlineOutput.textContent = buildOutlineMarkdown(this.draft);
  }

  /**
   * Read the page's data and state for the assistant: the theme, the episode
   * template, the current draft (preview + 12 scenes), the free-form draft text,
   * the character sheet, the beat library, the latest continuity findings, the
   * version, the outline as Markdown, and the partner link.
   *
   * :return: The state as plain JSON, with copies rather than live objects.
   */
  getState() {
    return {
      theme: this.theme,
      themeTitle: (THEMES.find((t) => t.id === this.theme) || THEMES[0]).title,
      themes: THEMES.map((t) => ({ id: t.id, title: t.title, logline: t.logline })),
      template: App.deepCopy(EPISODE_TEMPLATE),
      draft: App.deepCopy(this.draft),
      draftText: this.draft.draftText,
      characters: App.deepCopy(CHARACTERS),
      beats: App.deepCopy(BEATS),
      findings: App.deepCopy(this.findings),
      version: this.version,
      outlineMarkdown: buildOutlineMarkdown(this.draft),
      pageFacts: {
        partner: {
          text: App.plain(document.querySelector("#partner-note").textContent),
          label: PARTNER.label,
          href: PARTNER.pageUrl,
          networkUrl: PARTNER.networkUrl,
        },
      },
    };
  }

  /**
   * Switch the episode theme. Replaces the draft with that theme's starting draft.
   */
  setTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId);
    if (!theme) return App.refusal(`There is no theme with the id "${themeId}".`, "theme");
    this.theme = theme.id;
    this.draft = defaultDraft(theme.id);
    this.findings = [];
    this.version += 1;
    this.themeSelect.value = this.theme;
    this.themeLogline.textContent = this.themeLoglineText();
    this.draftText.value = this.draft.draftText;
    this.renderAll();
    return { ok: true, theme: this.theme, version: this.version };
  }

  /**
   * Find one scene by id: the preview, or one of the twelve scenes.
   * Returns undefined when no scene has that id.
   */
  findScene(sceneId) {
    return sceneId === "preview" ? this.draft.preview
      : this.draft.scenes.find((s) => s.id === sceneId);
  }

  /**
   * Edit one scene field (action or insert).
   */
  updateSceneField(sceneId, field, value) {
    if (field !== "action" && field !== "insert") {
      return App.refusal(`There is no editable field "${field}".`, "field");
    }
    if (typeof value !== "string" || value.length > App.MAX_FIELD) {
      return App.refusal(`Keep the ${field} under ${App.MAX_FIELD} characters.`, field);
    }
    const scene = this.findScene(sceneId);
    if (!scene) return App.refusal(`There is no scene with the id "${sceneId}".`, "scene");
    scene[field] = value;
    this.version += 1;
    this.renderOutline();
    return { ok: true, version: this.version };
  }

  /**
   * Edit one dialogue line. The speaker stays as it is; only the line changes.
   */
  updateDialogueLine(sceneId, lineIndex, value) {
    if (typeof value !== "string" || !value.trim() || value.length > App.MAX_FIELD) {
      return App.refusal("Give a dialogue line of 1 to 5000 characters.", "line");
    }
    const scene = this.findScene(sceneId);
    if (!scene) return App.refusal(`There is no scene with the id "${sceneId}".`, "scene");
    const d = (scene.dialogue || [])[lineIndex];
    if (!d) return App.refusal(`There is no dialogue line ${lineIndex} in ${sceneId}.`, "line");
    d.line = value;
    this.version += 1;
    this.renderOutline();
    return { ok: true, version: this.version };
  }

  /**
   * Replace the free-form draft text. The visitor can undo it by editing the
   * textarea on the page. The structured scenes stay as they are; the checker
   * reads both.
   */
  updateDraft(draftText) {
    if (typeof draftText !== "string" || !draftText.trim()) {
      return App.refusal("Give some draft text to save.", "draft_text");
    }
    if (draftText.length > App.MAX_DRAFT_TEXT) {
      return App.refusal(`Keep the draft text under ${App.MAX_DRAFT_TEXT} characters.`, "draft_text");
    }
    this.draft.draftText = draftText;
    this.findings = [];
    this.version += 1;
    this.draftText.value = draftText;
    this.renderOutline();
    return { ok: true, version: this.version, draftText };
  }

  /**
   * Run the deterministic Continuity Checker. With draft_text, it checks only
   * that text and changes nothing; without it, it checks the current draft and
   * stores the findings on the page.
   */
  runContinuityCheck(draftText) {
    if (draftText !== undefined) {
      if (typeof draftText !== "string" || !draftText.trim()) {
        return App.refusal("Give some draft text to check.", "draft_text");
      }
      if (draftText.length > App.MAX_DRAFT_TEXT) {
        return App.refusal(`Keep the draft text under ${App.MAX_DRAFT_TEXT} characters.`, "draft_text");
      }
      const findings = checkContinuity({ scenes: [], draftText });
      return { ok: true, findings, count: findings.length, version: this.version };
    }
    this.findings = checkContinuity(this.draft);
    this.renderFindings();
    return { ok: true, findings: App.deepCopy(this.findings), count: this.findings.length, version: this.version };
  }

  /**
   * Read-only preview of one fix: the text before and after, and whether it
   * still applies. Changes nothing.
   */
  previewFix(fixId) {
    if (typeof fixId !== "string" || !fixId) {
      return App.refusal("Give a fix id from check_continuity.", "fix_id");
    }
    const findings = checkContinuity(this.draft);
    const finding = findings.find((f) => f.id === fixId);
    if (!finding) {
      return App.refusal(`There is no fix "${fixId}" in the current draft. Run check_continuity again and use a fix id from its result.`, "fix_id");
    }
    const applied = applyFixToDraft(this.draft, finding);
    if (!applied.ok) return { ok: false, reason: applied.reason, fix_id: fixId, applicable: false };
    return {
      ok: true,
      fix_id: fixId,
      applicable: true,
      before: finding.found,
      after: finding.fix.replacement,
      finding: App.deepCopy(finding),
      version: this.version,
    };
  }

  /**
   * The read-only check behind apply_fix and its confirmation dialog. Returns
   * the details the dialog shows, or {refusal: reason} when the site refuses.
   */
  checkFix(fixId, expectedVersion) {
    if (expectedVersion !== this.version) {
      return { refusal: "The draft has changed since it was read. Run check_continuity again and use the new version and fix id." };
    }
    const preview = this.previewFix(fixId);
    if (!preview.ok) return { refusal: preview.reason };
    return {
      ok: true,
      fix_id: fixId,
      rule: preview.finding.rule,
      scene: preview.finding.scene,
      before: preview.before,
      after: preview.after,
      expected: preview.finding.expected,
      version: this.version,
      // The finding itself, so applyFix reuses this check instead of running
      // the checker a second time on a draft that has not changed since.
      finding: preview.finding,
    };
  }

  /**
   * Apply one continuity fix. Irreversible on the page: the visitor confirms it
   * first, and it cannot be undone except by editing the text back.
   */
  applyFix(fixId, expectedVersion) {
    const check = this.checkFix(fixId, expectedVersion);
    if (check.refusal) return App.refusal(check.refusal, "expectedVersion");
    const finding = check.finding;
    const applied = applyFixToDraft(this.draft, finding);
    if (!applied.ok) return App.refusal(applied.reason, "fix_id");
    this.draft = applied.draft;
    this.version += 1;
    this.findings = checkContinuity(this.draft);
    this.draftText.value = this.draft.draftText;
    this.renderAll();
    return {
      ok: true,
      fix_id: fixId,
      applied: { before: finding.found, after: finding.fix.replacement },
      version: this.version,
      findingsLeft: this.findings.length,
    };
  }

  /**
   * Return the current outline as Markdown.
   */
  getOutlineMarkdown() {
    return { ok: true, markdown: buildOutlineMarkdown(this.draft), version: this.version };
  }

  /**
   * Download the outline as a Markdown file. Page button only.
   */
  downloadOutline() {
    if (typeof Blob === "undefined" || typeof URL === "undefined") return;
    const blob = new Blob([buildOutlineMarkdown(this.draft)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dramadesk-episode-outline.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Copy the outline to the clipboard. Page button only.
   */
  copyOutline() {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      this.outlineOutput.textContent = buildOutlineMarkdown(this.draft);
      return;
    }
    navigator.clipboard.writeText(buildOutlineMarkdown(this.draft));
  }
}

// Start only on the site's page. The action bridge (bridge/bridge-actions.js) imports
// drama-data.js, not this file, in a frame that has none of the page's elements.
if (typeof document !== "undefined" && document.querySelector("#episode-structure")) {
  App.page = new App();
  App.page.start();
}
