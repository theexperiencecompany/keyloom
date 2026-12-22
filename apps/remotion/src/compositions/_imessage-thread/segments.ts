export type IMessageThreadHook = {
  text: string;
  /** How long the caption stays on screen. Defaults to `hookCaptionSeconds(text)`; an explicit value below the reading time is rejected. */
  seconds?: number;
  /** Path under public/imessage-thread/. When set, this clip plays full screen under the caption before the chat starts. */
  video?: string;
  /** How long the video hook plays before the chat. Defaults to the caption's seconds. */
  videoSeconds?: number;
  /** Seconds from the start of the video the caption stays up. Past the video hook it carries into the chat's hook band. */
  captionUntil?: number;
  /** Caption centre over the video hook, as a fraction of the frame height (default 0.42). */
  captionTop?: number;
};

export type Platform = "tiktok" | "youtube";

export type IMessageThreadOutro = {
  /** Shown under the GAIA logo, e.g. "heygaia.io". */
  url: string;
  /** Big line above the search bar, e.g. "follow for part 2". */
  cta?: string;
};

export type IMessageThreadMusic = {
  /** Path under public/imessage-thread/, loudness-normalised beforehand. */
  src: string;
  /** Peak level under the message sounds (0–1). */
  volume?: number;
};

export const OUTRO_SECONDS = 2;

export const HOOK_WORDS_PER_SECOND = 4;
const HOOK_MIN_SECONDS = 2.5;
const HOOK_MAX_SECONDS = 3.5;

export const hookReadSeconds = (text: string) =>
  text.trim().split(/\s+/).length / HOOK_WORDS_PER_SECOND;

/** The caption's on-screen time: its reading time, clamped to 2.5–3.5s, unless the props set it. */
export const hookCaptionSeconds = (hook: IMessageThreadHook) =>
  hook.seconds ??
  Math.min(
    HOOK_MAX_SECONDS,
    Math.max(HOOK_MIN_SECONDS, hookReadSeconds(hook.text)),
  );

/** Seconds of video-hook intro that run before the chat starts. */
export const videoHookSeconds = (hook?: IMessageThreadHook) =>
  hook?.video ? (hook.videoSeconds ?? hookCaptionSeconds(hook)) : 0;

/** Whether the caption outlives the video hook and carries on in the chat's hook band. */
export const captionCarriesIntoChat = (hook?: IMessageThreadHook) =>
  hook?.captionUntil !== undefined &&
  hook.captionUntil > videoHookSeconds(hook);

/** Seconds into the chat when its hook band has faded out. */
export const chatCaptionSeconds = (hook: IMessageThreadHook) =>
  captionCarriesIntoChat(hook)
    ? (hook.captionUntil ?? 0) - videoHookSeconds(hook)
    : hookCaptionSeconds(hook);

/** The outro that actually plays: none for `outro: null` (which survives the defaultProps merge, unlike a missing key). A multi-thread video passes null on every part but the last, so the stitched video ends on it. */
export const resolveOutro = (outro: IMessageThreadOutro | null | undefined) =>
  outro ?? undefined;

export const outroSeconds = (outro?: IMessageThreadOutro) =>
  outro ? OUTRO_SECONDS : 0;
