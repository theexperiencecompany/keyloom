import { type Beat, type BuiltThread, wordCount } from "./build";
import {
  MAP_H,
  MAP_W,
  mapMinHold,
  POI_LABEL_GAP,
  POI_LABEL_LINE,
  POI_RADIUS,
  POI_RING,
  pinPoint,
  poiLabelWidth,
} from "./mapGeometry";
import {
  hookReadSeconds,
  type IMessageThreadHook,
  type Platform,
} from "./segments";
import type { CallStatus, CallStep, MapSpec } from "./types";

export const MAX_BUBBLE_WORDS = 12;

export const PLATFORM_DURATION_SECONDS: Record<
  Platform,
  { min: number; max: number }
> = {
  tiktok: { min: 45, max: 75 },
  youtube: { min: 15, max: 75 },
};

const CALL_NEXT: Record<CallStatus, CallStatus[]> = {
  ringing: ["hold", "connected"],
  hold: ["hold", "connected"],
  connected: ["ended"],
  ended: [],
};
const CALL_ORDER = "ringing, hold (any number), connected, ended";

const isTimer = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;

/** Every reason a call card's steps cannot play: order, missing seconds or timers, timers running backwards. */
export function callStepProblems(id: string, steps: CallStep[]): string[] {
  const call = `Call "${id}"`;
  if (!Array.isArray(steps) || steps.length === 0)
    return [`${call} has no steps; it needs ${CALL_ORDER}.`];
  const problems: string[] = [];
  let timerFloor = 0;
  steps.forEach((step, i) => {
    const n = i + 1;
    const prev = steps[i - 1];
    const expected = prev ? CALL_NEXT[prev.status] : ["ringing"];
    if (!CALL_NEXT[step.status])
      problems.push(`${call} step ${n} has unknown status "${step.status}".`);
    else if (!expected.includes(step.status))
      problems.push(
        `${call} step ${n} "${step.status}" cannot ${prev ? `follow "${prev.status}"` : "start the call"}; the order is ${CALL_ORDER}.`,
      );
    if (step.status === "ringing") {
      if ("timerFrom" in step)
        problems.push(`${call} step ${n} is ringing, which has no timer.`);
    } else if (!isTimer(step.timerFrom))
      problems.push(
        `${call} step ${n} "${step.status}" needs timerFrom (seconds, 0 or more).`,
      );
    else if (step.timerFrom < timerFloor)
      problems.push(
        `${call} step ${n} "${step.status}" starts its timer at ${step.timerFrom}s, before the ${timerFloor}s the previous step reached.`,
      );
    if (step.status !== "ended" || step.seconds !== undefined) {
      if (typeof step.seconds !== "number" || !(step.seconds > 0))
        problems.push(
          `${call} step ${n} "${step.status}" needs seconds above 0.`,
        );
    }
    if (step.status === "hold" || step.status === "connected") {
      if (isTimer(step.timerFrom) && step.seconds > 0)
        timerFloor = step.timerFrom + step.seconds;
    } else if (step.status === "ended" && isTimer(step.timerFrom)) {
      timerFloor = step.timerFrom;
    }
  });
  if (steps[steps.length - 1]?.status !== "ended")
    problems.push(`${call} must end on "ended".`);
  return problems;
}

// A place marker and the name under it must sit wholly on the image.
const MAP_EDGE_PT = 2;

/** Every reason a map card cannot be drawn: no pins, pins off the image, or a hold too short for the pins to appear. */
export function mapProblems(id: string, map: MapSpec, hold: number): string[] {
  const card = `Map "${id}"`;
  const problems: string[] = [];
  if (map.pins.length === 0) problems.push(`${card} has no pins.`);
  if (!Number.isInteger(map.zoom))
    problems.push(`${card} zoom must be a whole number, got ${map.zoom}.`);
  for (const pin of map.pins) {
    const { x, y } = pinPoint(map, pin);
    const halfW = Math.max(POI_RADIUS + POI_RING, poiLabelWidth(pin.label) / 2);
    const top = y - POI_RADIUS - POI_RING;
    const bottom = y + POI_RADIUS + POI_RING + POI_LABEL_GAP + POI_LABEL_LINE;
    if (
      x - halfW < MAP_EDGE_PT ||
      x + halfW > MAP_W - MAP_EDGE_PT ||
      top < MAP_EDGE_PT ||
      bottom > MAP_H - MAP_EDGE_PT
    )
      problems.push(
        `${card} pin "${pin.label}" lands at ${x.toFixed(0)},${y.toFixed(0)} on a ${MAP_W}x${MAP_H} map; move the center or lower the zoom.`,
      );
  }
  const needed = mapMinHold(map.pins.length);
  if (hold < needed)
    problems.push(
      `${card} holds for ${hold}s but ${map.pins.length} pins need at least ${needed.toFixed(1)}s to drop and be read.`,
    );
  return problems;
}

type ThreadGuardInput = {
  beats: Beat[];
  hook?: IMessageThreadHook;
  platform: Platform;
  pinHook: boolean;
  /** One thread of a multi-thread video: its length is checked on the joined video, not here. */
  segment: boolean;
  built: BuiltThread;
  totalSeconds: number;
};

/** Throws one error naming every reason this video must not render. */
export function assertRenderable({
  beats,
  hook,
  platform,
  pinHook,
  segment,
  built,
  totalSeconds,
}: ThreadGuardInput) {
  const problems: string[] = [];

  if (hook?.seconds !== undefined) {
    const needed = hookReadSeconds(hook.text);
    if (hook.seconds < needed)
      problems.push(
        `Hook caption is on screen for ${hook.seconds}s but its ${hook.text.trim().split(/\s+/).length} words need at least ${needed}s to read (4 words/second).`,
      );
  }
  if (pinHook && !hook)
    problems.push("pinHook is set but the props have no hook caption.");
  if (!segment && !hook?.text.trim())
    problems.push("The video has no hook caption; every video opens with one.");

  const opener = beats.find((b) => !("banner" in b));
  if (opener && ("link" in opener || "map" in opener || "call" in opener))
    problems.push(
      `The first beat "${opener.id}" is a card; the chat opens already sent, so start with a message or a photo.`,
    );

  for (const b of beats)
    if ("call" in b) problems.push(...callStepProblems(b.id, b.call.steps));

  for (const b of beats)
    if ("map" in b) problems.push(...mapProblems(b.id, b.map, b.hold));

  for (const b of beats) {
    if (!("text" in b)) continue;
    const n = wordCount(b.text);
    if (n > MAX_BUBBLE_WORDS)
      problems.push(
        `Bubble "${b.id}" has ${n} words; the limit is ${MAX_BUBBLE_WORDS}.`,
      );
  }

  const { min, max } = PLATFORM_DURATION_SECONDS[platform];
  if (!segment && (totalSeconds < min || totalSeconds > max))
    problems.push(
      `Video is ${totalSeconds.toFixed(1)}s long; ${platform} needs ${min}-${max}s.`,
    );

  if (problems.length > 0)
    throw new Error(`IMessageThread refused to render: ${problems.join(" ")}`);

  for (const e of built.extensions)
    console.warn(
      `IMessageThread: "${e.id}" moved from ${e.from.toFixed(2)}s to ${e.to.toFixed(2)}s so the previous message stays on screen long enough.`,
    );
}
