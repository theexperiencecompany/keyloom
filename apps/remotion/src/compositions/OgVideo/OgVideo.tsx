import {
  AbsoluteFill,
  Easing,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandFrame } from "./_og/brand";
import { MacroThread } from "./_og/macro";
import { SignupOutro } from "./_og/outro";
import { Stage } from "./_og/stage";
import { loadOgFonts } from "./fonts";

/**
 * The film, in one idea: it acts before you ask, so there is no prompt.
 *
 * 0.00  the still. This frame only — it's the poster.
 * 0.10  the headline assembles glyph by glyph
 * 1.30  it leaves; the surface falls into shadow
 * 1.55  the camera crawls down a thread at 6× — one sentence at a time
 * 4.98  whip: the thread leaves, the CTA arrives on the same trajectory
 * 6.80  hold on heygaia.io
 */

export const OG_FPS = 60;
export const OG_TOTAL = 6.8;

const LINES = [
  "38 emails. 2 need you.",
  "booked, paid, on your calendar.",
  "you never had to ask.",
];

const T = {
  out: [1.3, 1.6] as const,
  dimIn: [1.28, 1.62] as const,
  macro: [1.55, 4.98] as const,
  dimOut: [4.92, 5.18] as const,
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const range = (t: number, [a, b]: readonly [number, number]) =>
  clamp01((t - a) / (b - a));

const easeInOut = (v: number) =>
  v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;

export type OgVideoProps = Record<string, never>;

export const OgVideo: React.FC<OgVideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Remotion delayRender is safe to start during render and loadOgFonts is cached.
  // Avoid useEffect: this composition is imported by a Next.js server route.
  loadOgFonts();

  const poster = frame === 0;
  const gone = range(t, T.out);
  const brandOpacity = poster ? 1 : t < T.out[1] ? 1 - gone : 0;

  const dim = range(t, T.dimIn) * (1 - range(t, T.dimOut));

  // Camera: three sentences, each a 0.5s crawl and a 0.65s hold.
  const step = (T.macro[1] - T.macro[0]) / LINES.length;
  const raw = (t - T.macro[0]) / step;
  const index = Math.max(0, Math.min(LINES.length - 1, Math.floor(raw)));
  const frac = clamp01(raw - index);
  const move = clamp01((frac - 0.18) / 0.52);
  const active =
    index >= LINES.length - 1 ? LINES.length - 1 : index + easeInOut(move);
  const motionBlur = 11 * Math.sin(Math.PI * move);

  const whipOut = Easing.in(Easing.cubic)(range(t, [4.98, 5.15]));
  const whipIn = Easing.out(Easing.cubic)(range(t, [5.15, 5.4]));

  const macroOpacity = range(t, [1.45, 1.7]) * (1 - whipOut);

  // Nothing is ever frozen.
  const camera = 1 + 0.012 * (t / OG_TOTAL);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})` }}>
        <Stage dim={dim} />

        <AbsoluteFill
          style={{
            opacity: macroOpacity,
            transform: `translateX(${-70 * whipOut}px)`,
            filter: whipOut > 0.01 ? `blur(${12 * whipOut}px)` : undefined,
          }}
        >
          <MacroThread
            items={LINES}
            active={active}
            blur={Math.max(motionBlur, 12 * whipOut)}
          />
        </AbsoluteFill>

        {t >= 5.15 ? (
          <AbsoluteFill
            style={{
              transform: `translateX(${46 * (1 - whipIn)}px)`,
              filter: whipIn < 0.99 ? `blur(${7 * (1 - whipIn)}px)` : undefined,
            }}
          >
            <SignupOutro t={t} />
          </AbsoluteFill>
        ) : null}

        <AbsoluteFill style={{ opacity: brandOpacity }}>
          <BrandFrame t={t} instant={poster} start={0.1} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
