// The playback maths of a call card: which step is showing, how far into it, and the timer reading.
import { Easing } from "remotion";
import type { CallStep } from "./types";

/** How long the finished "Call ended" card stays when its step names no seconds. */
export const ENDED_HOLD_SECONDS = 1.4;
const CROSSFADE_SECONDS = 0.45;

const ease = Easing.bezier(0.32, 0.72, 0, 1);

export const stepSeconds = (step: CallStep) =>
  step.seconds ?? ENDED_HOLD_SECONDS;

export const callSeconds = (steps: CallStep[]) =>
  steps.reduce((sum, step) => sum + stepSeconds(step), 0);

/** Timer reading `into` seconds after the step starts; null while ringing, frozen once ended. */
export function timerAt(step: CallStep, into: number) {
  if (step.status === "ringing") return null;
  return step.status === "ended" ? step.timerFrom : step.timerFrom + into;
}

export type CallState = {
  step: CallStep;
  /** Seconds since the current step began. */
  into: number;
  /** The step being faded out of; undefined once the crossfade is done or on the first step. */
  prev?: CallStep;
  /** The previous step's timer at the moment it ended. */
  prevTimer: number | null;
  /** 0 = still the previous step, 1 = fully the current one. */
  blend: number;
};

/** The call's state `elapsed` seconds after the card landed; the last step holds once the timeline is over. */
export function callStateAt(steps: CallStep[], elapsed: number): CallState {
  let start = 0;
  let index = 0;
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i] as CallStep;
    index = i;
    if (elapsed < start + stepSeconds(step) || i === steps.length - 1) break;
    start += stepSeconds(step);
  }
  const step = steps[index] as CallStep;
  const into = Math.max(0, elapsed - start);
  const prev = steps[index - 1];
  const fade = Math.min(CROSSFADE_SECONDS, stepSeconds(step));
  const blend = prev ? ease(Math.min(1, into / fade)) : 1;
  return {
    step,
    into,
    prev: blend < 1 ? prev : undefined,
    prevTimer: prev ? timerAt(prev, stepSeconds(prev)) : null,
    blend,
  };
}
