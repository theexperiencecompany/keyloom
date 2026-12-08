export type ChatMessage = {
  text: string;
  side: "left" | "right";
  delay: number;
  typingFrames: number;
  /**
   * Optional image attachment (data URL or static asset path). When set the
   * message renders as an iMessage photo bubble — the image masked into the
   * same curved-tail shape as a text bubble — and `text` is ignored.
   */
  image?: string;
  /**
   * Optional day/time divider shown ABOVE this message — e.g. "Today",
   * "Yesterday", "Mon 9:41 AM". Use it to separate an older conversation from a
   * new one. Rendered as a centered grey label (iMessage style); the message it
   * sits on always starts a fresh bubble group.
   */
  time?: string;
  /**
   * Mark this message as pre-existing conversation HISTORY: it's already on
   * screen from frame 0 with no typing/pop-in animation (and never typed on the
   * keyboard). Use it for the older conversation that sits above a "Today"
   * divider, so only the new messages animate in. `delay`/`typingFrames` are
   * ignored for history messages.
   */
  history?: boolean;
  /**
   * Optional custom sound effect played the moment THIS bubble lands, layered
   * on top of the default iMessage swoosh. A static asset path (e.g.
   * "sounds/memes/fahhh.mp3") or an inline data URL from an uploaded file.
   * History messages never trigger it (they're on screen from frame 0).
   */
  sound?: string;
  /**
   * Optional emoji reaction rendered as a small pill overlapping the bubble
   * corner (WhatsApp/Telegram long-press style). e.g. "❤️", "👍".
   */
  reaction?: string;
  /**
   * Centered day chip rendered above this message, e.g. "TODAY" or "MONDAY".
   * WhatsApp/Telegram style; separate from `time` (the in-bubble timestamp).
   */
  divider?: string;
  /** Voice note length in seconds — renders a play disc + waveform bubble. */
  voice?: number;
  /** Show the "Forwarded" label above the caption. */
  forwarded?: boolean;
  /** File card (name + size), rendered as a document bubble. */
  document?: { name: string; size: string };
};
