import type { ChatMessage } from "../../editors/types";

export const WEB_FPS = 60;

/**
 * Beats mirror the GAIA dev fixture (`/dev/chat-demo`) so a side-by-side
 * recording lines up. Times are in frames at 60fps.
 */
export const WEB_BEAT = {
  user: 18,
  loading: 72,
  tools: 180,
  expand: 324,
  bot: 396,
  done: 756,
  end: 800,
} as const;

export const EXPAND_FRAMES = 18;

export function progressiveText(text: string, progress: number) {
  if (progress <= 0) return "";
  if (progress >= 1) return text;
  return text.slice(0, Math.max(0, Math.floor(text.length * progress)));
}

/** Seconds a thread runs: one scripted turn, same beats as the web fixture. */
export function webThreadFrames(messages: ChatMessage[]) {
  const hasBot = messages.some((m) => m.side === "left");
  return hasBot ? WEB_BEAT.end : WEB_BEAT.tools + 60;
}
