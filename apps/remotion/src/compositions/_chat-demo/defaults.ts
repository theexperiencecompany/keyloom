import type { ClipStyleDefaults } from "../../clip-style";
import { DISCORD_FONT, SLACK_FONT } from "../../fonts";
import { SF_TEXT } from "../_imessage-thread/fonts";

/** Fallback header avatar when a chat composition doesn't provide one. */
export const DEFAULT_AVATAR = "/gaia-glow.png";

/** How each app looks out of the box: what the universal Style section overrides. */
export const WHATSAPP_STYLE: Record<"light" | "dark", ClipStyleDefaults> = {
  light: {
    background: "#EFE7DD",
    color: "#0B141A",
    fontFamily: SF_TEXT,
    accent: "#1DAA61",
  },
  dark: {
    background: "#0B141A",
    color: "#E9EDEF",
    fontFamily: SF_TEXT,
    accent: "#1DAA61",
  },
};

export const TELEGRAM_STYLE: ClipStyleDefaults = {
  background: "#9CC5E8",
  color: "#0B141A",
  fontFamily: SF_TEXT,
  // Telegram's floating controls are ink-coloured; an override tints them.
  accent: "#0B141A",
};

export const SLACK_STYLE: Record<"light" | "dark", ClipStyleDefaults> = {
  light: {
    background: "#FFFFFF",
    color: "#1D1C1D",
    fontFamily: SLACK_FONT,
    accent: "#1264A3",
  },
  dark: {
    background: "#1A1C20",
    color: "#F8F8F8",
    fontFamily: SLACK_FONT,
    accent: "#98DDFC",
  },
};

export const DISCORD_STYLE: ClipStyleDefaults = {
  background: "#1A1A1E",
  color: "#DFE0E2",
  fontFamily: DISCORD_FONT,
  accent: "#5865F2",
};
