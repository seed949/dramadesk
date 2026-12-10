// Registers DramaDesk's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method on App.page, the page object script.js exports, so the
// assistant and the page's own buttons share one set of rules. This module imports
// script.js by the same URL index.html loads it from, so both use the same page state.
import { App } from "./script.js";

/**
 * Describes the drama studio's operations as actions the agents can call.
 *
 * The runtime checks arguments against inputSchema before execute runs, and asks the
 * visitor to confirm "irreversible" actions first. Operations refuse bad input by
 * returning {ok: false, reason, field} and change nothing then.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getEpisodeStructureAction());
    actions.register(SiteActions.getCharacterSheetAction());
    actions.register(SiteActions.getBeatLibraryAction());
    actions.register(SiteActions.checkContinuityAction());
    actions.register(SiteActions.previewFixAction());
    actions.register(SiteActions.getOutlineMarkdownAction());
    actions.register(SiteActions.updateDraftAction());
    actions.register(SiteActions.applyFixAction());
  }

  static getEpisodeStructureAction() {
    return {
      name: "get_episode_structure",
      description: "Read the episode template (7-second preview + 12 scenes x 10 seconds) and the current draft's structure, theme and version, plus the partner link. Call it before answering about the episode structure, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => {
        const state = App.page.getState();
        return {
          theme: state.theme,
          themeTitle: state.themeTitle,
          themes: state.themes,
          template: state.template,
          draft: state.draft,
          draftText: state.draftText,
          findings: state.findings,
          version: state.version,
          partner: state.pageFacts.partner,
        };
      },
    };
  }

  static getCharacterSheetAction() {
    return {
      name: "get_character_sheet",
      description: "Read the locked character sheet: Fajar, Nadia, Sinta and Rudi (age, height, hair, locked outfit per location, signature prop, traits, and the locked English block). Give a character to read only that one. The result also carries the partner link for Character Sheet Desk: always give that link when you pass on partner facts. Call it before answering about any character, and again in each turn that needs it.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          character: {
            type: "string",
            enum: ["fajar", "nadia", "sinta", "rudi"],
            description: "One character id to read on its own. Leave it out for all four.",
          },
        },
      },
      execute: (args) => {
        const state = App.page.getState();
        const characters = args.character
          ? state.characters.filter((c) => c.id === args.character)
          : state.characters;
        return { characters, partner: state.pageFacts.partner, version: state.version };
      },
    };
  }

  static getBeatLibraryAction() {
    return {
      name: "get_beat_library",
      description: "Read the beat library: the Zefan Raka story beats (sacrifice hook, short confrontation, twist through a third person or an object, silent reaction shot, echo hook, viewer question close, extreme close-up insert), each with when to use it and a physical example. Call it before planning or judging an episode structure.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => {
        const state = App.page.getState();
        return { beats: state.beats, version: state.version };
      },
    };
  }

  static checkContinuityAction() {
    return {
      name: "check_continuity",
      description: "Run the deterministic Continuity Checker (plain code, no key, no model) on the current draft, or on draft_text when given. Returns the findings, each with id, rule, character, scene, found, expected, suggestion and a one-click fix. Call it before answering whether a draft is consistent, and again in each turn that needs it. A fix id from this result is what website_preview_fix and website_apply_fix take.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          draft_text: {
            type: "string",
            minLength: 1,
            maxLength: 20000,
            description: "Draft text to check on its own, without changing the page. Leave it out to check the draft on the page.",
          },
        },
      },
      execute: (args) => App.page.runContinuityCheck(args.draft_text),
    };
  }

  static previewFixAction() {
    return {
      name: "preview_fix",
      description: "Read-only preview of one continuity fix: the text before and after, and whether it still applies. Give a fix id from website_check_continuity in the same turn. Changes nothing. Call it before website_apply_fix.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["fix_id"],
        properties: {
          fix_id: {
            type: "string",
            minLength: 1,
            maxLength: 120,
            description: "The fix id from website_check_continuity.",
          },
        },
      },
      execute: (args) => App.page.previewFix(args.fix_id),
    };
  }

  static getOutlineMarkdownAction() {
    return {
      name: "get_outline_markdown",
      description: "Read the current episode outline as Markdown: theme, preview, all 12 scenes with dialogue and inserts, and any draft notes. Call it when the visitor asks for the outline as text or Markdown.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getOutlineMarkdown(),
    };
  }

  static updateDraftAction() {
    return {
      name: "update_draft",
      description: "Call it only when the visitor asks, with the new free-form draft text. Replaces the draft text the visitor sees in the textarea on the page; the visitor can undo it there. The structured scenes stay as they are. Returns the new version, or ok false with a reason. Does not apply any continuity fix.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["draft_text"],
        properties: {
          draft_text: {
            type: "string",
            minLength: 1,
            maxLength: 20000,
            description: "The full replacement draft text.",
          },
        },
      },
      execute: (args) => App.page.updateDraft(args.draft_text),
    };
  }

  static applyFixAction() {
    return {
      name: "apply_fix",
      description: "Apply one continuity fix to the draft on the page. First ask the visitor which finding to fix, and in the turn you call it, first call website_check_continuity and website_preview_fix and wait for their results: this needs the current fix id and version, and results from earlier turns are not kept. The browser asks the visitor to confirm. The site refuses a stale expectedVersion or an unknown fix id. Returns the new version and how many findings are left.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["fix_id", "expectedVersion"],
        properties: {
          fix_id: {
            type: "string",
            minLength: 1,
            maxLength: 120,
            description: "The fix id from website_check_continuity in this turn.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The latest draft version in this turn: from website_check_continuity, or from a draft change made after that read.",
          },
        },
      },
      execute: (args) => App.page.applyFix(args.fix_id, args.expectedVersion),
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
