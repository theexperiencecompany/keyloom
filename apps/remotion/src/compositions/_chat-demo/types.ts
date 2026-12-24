import type { ClipStyleDefaults } from "../../clip-style";

export type ChatPlatform = "whatsapp" | "slack" | "discord" | "telegram";

export interface ChatMessageItem {
  id?: string | number;
  from?: "me" | "them";
  text?: string;
  /** Photo attachment (data URL or asset path) — renders an image bubble. */
  image?: string;
  time?: string;
  author?: string;
  /** The author is an app, which Slack and Discord tag beside its name. */
  bot?: boolean;
  avatar?: string;
  typing?: boolean;
  /** Frames since this message first became visible. Drives the pop-in animation. */
  enterFrames?: number;
  /**
   * Frames since the typing indicator swapped to the real message. Drives the
   * iMessage "morph": the bubble inflates from the tail corner and the row's
   * height grows from the dots bubble to the full message. Only set for
   * messages that actually showed a typing phase.
   */
  revealFrames?: number;
  /** Delivery state for outgoing ticks/checks. Derived per platform. */
  ticks?: "sent" | "delivered" | "read";
  /** Optional emoji reaction pill overlapping the bubble corner. */
  reaction?: string;
  /** Centered day chip ("TODAY") rendered above this message. */
  divider?: string;
  /** Voice-note length in seconds. */
  voice?: number;
  /** Forwarded label above the caption. */
  forwarded?: boolean;
  /** File card (name + size), rendered as a document bubble. */
  document?: { name: string; size: string };
}

export interface ChatDemoProps {
  platform: ChatPlatform;
  messages: ChatMessageItem[];
  title?: string;
  headerAvatar?: string;
  theme?: "light" | "dark";
  /**
   * Universal Style, already resolved against the composition's defaults.
   * Each platform maps `background` to the chat-screen background, `color` to
   * the primary message text, `fontFamily` to the root font, and `accent` to
   * its main brand accent, such as the outgoing bubble, send button or header
   * tint.
   */
  clip: ClipStyleDefaults;
  /** Logical width the platform lays out at; under 420 it is a phone screen. */
  designWidth?: number;
  /** Drawn on a phone that supplies the status bar: leaves room for it, and stacks messages from the top. */
  embedded?: boolean;
}
