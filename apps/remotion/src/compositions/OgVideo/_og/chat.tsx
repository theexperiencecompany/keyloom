import { spring } from "remotion";

/**
 * GAIA's message style: zinc-800, 24px radius, 20px text, iOS 26 droplet tail.
 *
 * There is no per-message animation. The thread is a single column that scrolls
 * up at one continuous speed — messages arrive by entering the frame, the way
 * they do in the app. One motion, no metronome, nothing to fight.
 */

const ZINC_800 = "#27272a";
const ZINC_100 = "#f4f4f5";
const LINE = 30;
const PAD_Y = 10;
const GAP = 12;

export const slotHeight = (text: string, s: number) =>
  (PAD_Y * 2 + LINE * text.split("\n").length) * s + GAP * s;

export const threadHeight = (items: string[], s: number) =>
  items.reduce((sum, t) => sum + slotHeight(t, s), 0);

const DROPLET_RECEIVED =
  "M18.866 0C18.808 0 18.759.039 18.713.075C13.505 4.146 10.831 6.106 7.403 5.993C7.238 5.988 7.16 5.792 7.269 5.668C9.484 3.157 10.216 1.885 10 .942C9.853-.057 7.943-2.582 6.67-4C6.636-4.037 6.601-4.071 6.562-4.102C2.555-7.404 0-12.403 0-18L18.866-18Z";

function Tail({ s }: { s: number }) {
  return (
    <svg
      width={20 * s}
      height={24 * s}
      viewBox="0 -18 20 24"
      aria-hidden
      style={{
        position: "absolute",
        bottom: -6 * s,
        left: 2 * s,
        display: "block",
      }}
    >
      <path d={DROPLET_RECEIVED} fill={ZINC_800} />
    </svg>
  );
}

export function GaiaBubble({
  text,
  s,
  width,
}: {
  text: string;
  s: number;
  width: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        maxWidth: width,
        background: ZINC_800,
        color: ZINC_100,
        padding: `${PAD_Y * s}px ${22 * s}px`,
        borderRadius: 24 * s,
        fontFamily:
          '"SF Pro Text", "SF Pro Display", -apple-system, system-ui, sans-serif',
        fontSize: 20 * s,
        lineHeight: `${LINE * s}px`,
        letterSpacing: "-0.01em",
        whiteSpace: "pre",
      }}
    >
      {text}
      <Tail s={s} />
    </div>
  );
}

/**
 * Five messages, five fixed slots. Nothing moves as a group — each pill has its
 * own spring and animates alone, in place: it rises 26px, scales from 0.86, and
 * settles with a small overshoot. Because the layout never changes, one pill
 * landing can't nudge the others, which is what makes it read as individual.
 */
export function MessageThread({
  items,
  s,
  width,
  frame,
  fps,
  startFrame,
  delays,
}: {
  items: string[];
  s: number;
  width: number;
  frame: number;
  fps: number;
  startFrame: number;
  /** Seconds after startFrame for each message. Uneven on purpose: a perfect
   *  cadence reads as a metronome, a slightly loose one reads as alive. */
  delays: number[];
}) {
  return (
    <div
      style={{
        width,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      {items.map((text, i) => {
        const at = startFrame + Math.round((delays[i] ?? 0) * fps);
        const p = Math.max(
          0,
          spring({
            frame: frame - at,
            fps,
            config: { damping: 24, stiffness: 340, mass: 1 },
            durationInFrames: 30,
          }),
        );

        return (
          <div
            key={`${i}-${text}`}
            style={{
              height: slotHeight(text, s),
              display: "flex",
              alignItems: "flex-end",
              overflow: "visible",
            }}
          >
            <div
              style={{
                opacity: Math.min(1, p * 5),
                transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`,
                transformOrigin: "0% 100%",
              }}
            >
              <GaiaBubble text={text} s={s} width={width} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
