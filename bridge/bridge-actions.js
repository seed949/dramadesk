// The reads DramaDesk shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's
// assistant calls this site, the bridge loads it in a hidden frame on this site's
// origin, which has no page. Only the names in the manifest's "actions.agentTools"
// reach a partner's agents. Every read here returns only facts the public page
// already shows, so callerOrigins is ["*"]. No write or irreversible action is
// shared: a partner's visitor changes a draft on this site's own page.
import {
  CHARACTERS,
  BEATS,
  EPISODE_TEMPLATE,
  THEMES,
  PARTNER,
  defaultDraft,
  checkContinuity,
  buildOutlineMarkdown,
} from "../drama-data.js";

/**
 * Shares four reads with the partner sites that call this site's network: the
 * episode structure, the locked character sheet, the beat library, and the
 * deterministic continuity check (run on the default Episode 9 draft, or on
 * draft text the caller passes).
 */
class BridgeActions {
  /**
   * Every site on the web: each read returns only what the public page shows.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.getEpisodeStructureAction());
    actions.register(BridgeActions.getCharacterSheetAction());
    actions.register(BridgeActions.getBeatLibraryAction());
    actions.register(BridgeActions.checkContinuityAction());
  }

  static getEpisodeStructureAction() {
    return {
      name: "get_episode_structure",
      description: "Read the episode template (7-second preview + 12 scenes x 10 seconds) and the default Episode 9 draft structure, plus the partner link. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => {
        const draft = defaultDraft("after-confession");
        return {
          theme: draft.theme,
          themeTitle: draft.themeTitle,
          themes: THEMES.map((t) => ({ id: t.id, title: t.title, logline: t.logline })),
          template: JSON.parse(JSON.stringify(EPISODE_TEMPLATE)),
          draft,
          partner: { label: PARTNER.label, href: PARTNER.pageUrl, networkUrl: PARTNER.networkUrl },
        };
      },
    };
  }

  static getCharacterSheetAction() {
    return {
      name: "get_character_sheet",
      description: "Read the locked character sheet: Fajar, Nadia, Sinta and Rudi (age, height, hair, locked outfit per location, signature prop, traits, and the locked English block). Give a character to read only that one. The result also carries the partner link for Character Sheet Desk. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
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
        const characters = args.character
          ? CHARACTERS.filter((c) => c.id === args.character)
          : CHARACTERS;
        return {
          characters: JSON.parse(JSON.stringify(characters)),
          partner: { label: PARTNER.label, href: PARTNER.pageUrl, networkUrl: PARTNER.networkUrl },
        };
      },
    };
  }

  static getBeatLibraryAction() {
    return {
      name: "get_beat_library",
      description: "Read the beat library: the Zefan Raka story beats, each with when to use it and a physical example. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({ beats: JSON.parse(JSON.stringify(BEATS)) }),
    };
  }

  static checkContinuityAction() {
    return {
      name: "check_continuity",
      description: "Run the deterministic Continuity Checker (plain code, no key, no model) on the default Episode 9 draft, or on draft_text when given. Returns the findings, each with id, rule, character, scene, found, expected, suggestion and a fix. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          draft_text: {
            type: "string",
            minLength: 1,
            maxLength: 20000,
            description: "Draft text to check on its own. Leave it out to check the default Episode 9 draft.",
          },
        },
      },
      execute: (args) => {
        const fallback = defaultDraft("after-confession");
        const draft = args.draft_text
          ? { scenes: [], draftText: args.draft_text }
          : fallback;
        const findings = checkContinuity(draft);
        return { findings, count: findings.length, outlineMarkdown: buildOutlineMarkdown(fallback) };
      },
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
