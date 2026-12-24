// No value imports from "remotion", here or below: a Next.js server route reads the scene's length through this file.
import type { CallStep, MapSpec, Sender, ThreadItem } from "./types";

// Times derive from reading length; a beat inherits the previous beat's clock time.
// A "Today 3:10 PM" stamp shows only after a gap of STAMP_GAP_MIN minutes or more.

// The opening message (and its timestamp) is already on screen at frame 0; the chat never starts empty.
// `chain`: lands right after the previous message as one burst (no typing dots, no read pause).
/** Meme sound effects a beat can fire as it lands, on top of the normal message sound. */
export const MEME_SOUNDS = {
  fahh: "sounds/memes/fahh.mp3",
  boom: "sounds/memes/boom.mp3",
} as const;
export type MemeSound = keyof typeof MEME_SOUNDS;

/** Avatar a notification banner shows when its beat names none. */
export const GAIA_AVATAR = "avatars/gaia-avatar.webp";

/** How long the finished "Call ended" card stays when its step names no seconds. */
export const ENDED_HOLD_SECONDS = 1.4;

export const stepSeconds = (step: CallStep) =>
  step.seconds ?? ENDED_HOLD_SECONDS;

export const callSeconds = (steps: CallStep[]) =>
  steps.reduce((sum, step) => sum + stepSeconds(step), 0);

type Base = {
  id: string;
  /** A meme sound effect played when this beat lands. */
  sound?: MemeSound;
  time?: string /** Explicit date for the divider, e.g. "Sep 8". */;
  day?: string;
  chain?: boolean;
  /** Already on screen at frame 0: earlier messages of a chat the video returns to, or an old message at the top. */
  pre?: boolean;
};
export type Beat =
  | (Base & { from: Sender; text: string; think?: number })
  /** Photos GAIA sends, or the user's own when `from: "user"` (right side, blue-side iMessage photo send). */
  | (Base & {
      images: string[];
      hold: number;
      aspect?: number;
      from?: Sender;
    })
  /** A link or file card; GAIA's by default, the user's (right side) with `from: "user"`. */
  | (Base & {
      link: { url: string; title: string; domain: string; image?: string };
      hold: number;
      from?: Sender;
    })
  /** An Apple Maps share card: the basemap with pins dropping in one by one. Bake the image first with `bun run --cwd apps/remotion prebake:map`. */
  | (Base & { map: MapSpec; hold: number })
  | (Base & {
      tap: string;
      hold: number;
      /** Fullscreen slideshow while expanded: image paths under public/imessage-thread/. Defaults to the tapped photo alone. */
      cycle?: string[];
      /** Seconds per fullscreen image. Defaults to the whole hold (no cycling). */
      interval?: number;
    })
  /** One call card that morphs through `steps` in place; the next beat starts once the last step has played. */
  | (Base & { call: { with: string; steps: CallStep[] } })
  /** A notification banner sliding over the thread for `hold` seconds, e.g. GAIA texting while you chat with someone else. */
  | {
      id: string;
      banner: { from: string; text: string; avatar?: string };
      hold: number;
    }
  | (Base & { react: string; by: Sender; emoji: string; afterRead?: boolean })
  /** Hold the frame in silence for N seconds (time passing, nobody replying). */
  | (Base & { pause: number });

// Pacing (seconds).
const TYPING = 0.35; // GAIA's typing bubble before each message
const BROWSER_TYPING = 1.1; // longer while GAIA is off using the browser
const USER_LEAD = 0.8; // the user's pause before a reply lands
const OPENER_GAP = 0.2; // the second message pops almost at once, so the first second moves
const PRE_LANDED_AT = -1; // lands before frame 0, so the spring has fully settled when the video starts
const READ_BASE = 0.35;
const READ_PER_WORD = 0.07;
const STAMP_LEAD = 0.35; // a new timestamp shows alone for a beat before the message starts
const REACTION_DELAY = 0.6; // after the target message lands
const REACTION_HOLD = 0.45;
const CHAIN_GAP = 0.2;
const END_HOLD = 1.2;
const STAMP_GAP_MIN = 60;
// A message stays on screen at least this long before the next item may arrive.
const MIN_ON_SCREEN_BASE = 0.6;
const MIN_ON_SCREEN_PER_WORD = 0.14;

export const wordCount = (s: string) => s.trim().split(/\s+/).length;

// "3:10 PM" -> its status-bar form, meridiem and minutes since midnight.
function parseClock(time: string) {
  const match = time.match(/^(\d+):(\d+) (AM|PM)$/);
  if (!match) throw new Error(`Beat time "${time}" must look like "3:10 PM"`);
  const [, h = "", m = "", ap = ""] = match;
  return {
    hm: `${h}:${m}`,
    ap,
    minutes: ((+h % 12) + (ap === "PM" ? 12 : 0)) * 60 + +m,
  };
}

/** A message whose next item was pushed back so it stays readable. */
export type TimingExtension = { id: string; from: number; to: number };

export type BuiltThread = {
  items: ThreadItem[];
  clock: { at: number; time: string }[];
  /** Seconds until the last beat has been read, plus the end hold. */
  end: number;
  /** When the most recent image stack lands. */
  imagesAt: number;
  /** Items pushed later than the script's own pacing to give the previous message its minimum read time. */
  extensions: TimingExtension[];
  /** Meme sound effects, at the moment their beat lands. */
  soundCues: { at: number; sound: MemeSound }[];
};

export function buildThread(beats: Beat[], endHold = END_HOLD): BuiltThread {
  const items: ThreadItem[] = [];
  const clock: { at: number; time: string }[] = [];
  const landedAt: Record<string, number> = {};
  let t = 0;
  let lastAt = 0;
  let imagesAt = 0;
  let time = "";
  let day = "";
  let lastMin = -Infinity;
  const extensions: TimingExtension[] = [];
  let earliestNext = 0;

  // The previous text message must have been readable for its minimum time before this item lands.
  const settle = (id: string, at: number) => {
    if (at >= earliestNext) return at;
    extensions.push({ id, from: at, to: earliestNext });
    return earliestNext;
  };

  const opening = () => items.every((i) => i.kind === "divider");

  // Called at the moment a beat starts on screen (typing dots or the message itself).
  const begin = (b: Base) => {
    if (b.time && b.time !== time) {
      const clockTime = parseClock(b.time);
      const min = clockTime.minutes;
      const newDay = b.day !== undefined && b.day !== day;
      // a clock that runs backwards means midnight passed
      if (newDay || min < lastMin || min - lastMin >= STAMP_GAP_MIN) {
        const { hm, ap } = clockTime;
        const at = opening() || b.pre ? PRE_LANDED_AT : t;
        items.push({
          id: `stamp-${b.id}`,
          kind: "divider",
          at,
          day: b.day ?? day ?? "Today",
          time: `${hm} ${ap}`,
        });
        clock.push({ at, time: hm });
        if (at === t) t += STAMP_LEAD;
      } else {
        clock.push({ at: t, time: clockTime.hm });
      }
      time = b.time;
      lastMin = min;
      if (b.day) day = b.day;
    }
  };

  // The user's reply waits USER_LEAD, except the first one after the opener.
  const userLead = () =>
    items.filter((i) => i.kind !== "divider").length === 1
      ? OPENER_GAP
      : USER_LEAD;

  for (const b of beats) {
    if ("pause" in b) {
      t += b.pause;
      continue;
    }
    if ("react" in b) {
      // afterRead: the reaction answers the message, so it comes once it's been read.
      const targetAt = landedAt[b.react];
      if (targetAt === undefined)
        throw new Error(
          `Reaction "${b.id}" targets "${b.react}", which hasn't landed earlier`,
        );
      const at = b.pre
        ? PRE_LANDED_AT
        : Math.max(targetAt + REACTION_DELAY, b.afterRead ? t : 0);
      items.push({
        id: b.id,
        kind: "reaction",
        at,
        target: b.react,
        by: b.by,
        emoji: b.emoji,
      });
      if (!b.pre) t = Math.max(t, at + REACTION_HOLD);
    } else if ("tap" in b) {
      const at = t;
      const target = items.find((i) => i.id === b.tap);
      if (target?.kind === "link") target.tapAt = at;
      if (target?.kind === "images") {
        target.tapAt = at;
        target.expandUntil = at + b.hold;
        const first = target.srcs[0];
        target.cycle = b.cycle ?? (first ? [first] : []);
        target.cycleInterval = b.interval ?? b.hold;
      }
      t = at + b.hold;
    } else if ("text" in b) {
      const first = opening() || b.pre === true;
      begin(b);
      const typing =
        !first && b.from === "gaia" && !b.chain
          ? (b.think ?? TYPING)
          : undefined;
      const at = first
        ? PRE_LANDED_AT
        : settle(
            b.id,
            b.chain ? lastAt + CHAIN_GAP : t + (typing ?? userLead()),
          );
      earliestNext = first
        ? 0
        : at + MIN_ON_SCREEN_BASE + MIN_ON_SCREEN_PER_WORD * wordCount(b.text);
      items.push({
        id: b.id,
        kind: "text",
        at,
        from: b.from,
        text: b.text,
        typing,
      });
      landedAt[b.id] = lastAt = at;
      t = first ? 0 : at + READ_BASE + READ_PER_WORD * wordCount(b.text);
    } else if ("images" in b) {
      const first = opening() || b.pre === true;
      begin(b);
      // GAIA's photos start with typing dots; the user's land after a short pause, with no dots.
      const from = b.from ?? "gaia";
      const typing =
        !first && from === "gaia" && !b.chain ? BROWSER_TYPING : undefined;
      const at = first
        ? PRE_LANDED_AT
        : settle(
            b.id,
            b.chain ? lastAt + CHAIN_GAP : t + (typing ?? userLead()),
          );
      items.push({
        id: b.id,
        kind: "images",
        at,
        from,
        srcs: b.images,
        typing,
        aspect: b.aspect,
      });
      if (b.time) {
        clock.push({ at, time: parseClock(b.time).hm });
        time = b.time;
        lastMin = parseClock(b.time).minutes;
      }
      landedAt[b.id] = imagesAt = lastAt = at;
      t = first ? 0 : at + b.hold;
      if (first) earliestNext = 0;
    } else if ("banner" in b) {
      items.push({
        id: b.id,
        kind: "banner",
        at: t,
        until: t + b.hold,
        sender: b.banner.from,
        text: b.banner.text,
        avatar: b.banner.avatar ?? GAIA_AVATAR,
      });
      landedAt[b.id] = t;
      t += b.hold;
    } else if ("map" in b) {
      begin(b);
      const at = settle(b.id, b.chain ? lastAt + CHAIN_GAP : t + 0.4);
      items.push({ id: b.id, kind: "map", at, from: "gaia", map: b.map });
      landedAt[b.id] = lastAt = at;
      t = at + b.hold;
    } else if ("call" in b) {
      begin(b);
      const at = settle(b.id, b.chain ? lastAt + CHAIN_GAP : t + 0.4);
      items.push({
        id: b.id,
        kind: "call",
        at,
        from: "gaia",
        with: b.call.with,
        steps: b.call.steps,
      });
      landedAt[b.id] = lastAt = at;
      t = at + callSeconds(b.call.steps);
    } else {
      begin(b);
      const at = settle(b.id, b.chain ? lastAt + CHAIN_GAP : t + 0.4);
      items.push({
        id: b.id,
        kind: "link",
        at,
        from: b.from ?? "gaia",
        ...b.link,
      });
      landedAt[b.id] = lastAt = at;
      t = at + b.hold;
    }
  }
  const soundCues = beats.flatMap((b) => {
    const sound = "sound" in b ? b.sound : undefined;
    if (!sound) return [];
    const at = landedAt[b.id];
    if (at === undefined)
      throw new Error(`Beat "${b.id}" has a sound but never lands on screen.`);
    return [{ at, sound }];
  });
  return { items, clock, end: t + endHold, imagesAt, extensions, soundCues };
}
