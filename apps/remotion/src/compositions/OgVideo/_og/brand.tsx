import { Easing, Img, interpolate, staticFile } from "remotion";
import { OG_SANS } from "../fonts";

/**
 * The docs OG image, as a component: 1920×1008 (the shipped 1200×630 still
 * scaled 1.6×). Logo 453×126 at (734, 286), headline 113pt Aeonik on a 117px
 * leading — all measured off docs/images/og-image.webp.
 *
 * The type is set per character and revealed letter by letter: each glyph
 * resolves from blur, so the line assembles rather than fades.
 */

const LOGO_W = 471.4; // canvas width that yields a 453px visible lockup
const LOGO_LEFT = 722.7;
const LOGO_TOP = 280.3;
const LINE1_TOP = 489;
const LINE_HEIGHT = 117;
const SIZE = 113;

const LINES = ["the personal assistant", "for your daily life"];

/** Seconds each glyph takes to resolve, and the gap between glyphs. */
const GLYPH_DURATION = 0.44;
const GLYPH_STAGGER = 0.014;

const CHAR_COUNT = LINES.join("").length;

function Glyph({
  char,
  t,
  start,
  index,
}: {
  char: string;
  t: number;
  start: number;
  index: number;
}) {
  const at = start + index * GLYPH_STAGGER;
  const p = interpolate(t, [at, at + GLYPH_DURATION], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span
      style={{
        display: "inline-block",
        opacity: p,
        filter: p < 0.999 ? `blur(${(1 - p) * 11}px)` : undefined,
        transform: `translateY(${(1 - p) * 9}px)`,
      }}
    >
      {char === " " ? "\u00A0" : char}
    </span>
  );
}

export function BrandFrame({
  /** Seconds since the reveal began. */
  start = 0,
  /** Poster frame: everything resolved, no animation. */
  instant = false,
  t = 0,
}: {
  start?: number;
  instant?: boolean;
  t?: number;
}) {
  const logoIn = instant
    ? 1
    : interpolate(t, [start, start + 0.45], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });

  let glyph = 0;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 760,
          width: 1320,
          height: 640,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(120,215,255,0.28) 0%, rgba(30,120,220,0.10) 46%, rgba(0,20,80,0) 72%)",
          filter: "blur(30px)",
          opacity: 0.85,
        }}
      />

      <Img
        src={staticFile("og-video/brand/gaia_wordmark_white.png")}
        style={{
          position: "absolute",
          left: LOGO_LEFT,
          top: LOGO_TOP,
          width: LOGO_W,
          opacity: logoIn,
          transform: `scale(${0.96 + 0.04 * logoIn})`,
          transformOrigin: "50% 50%",
          filter: "drop-shadow(0 14px 50px rgba(0,12,40,0.5))",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: LINE1_TOP,
          textAlign: "center",
          fontFamily: OG_SANS,
          fontWeight: 600,
          fontSize: SIZE,
          lineHeight: `${LINE_HEIGHT}px`,
          letterSpacing: "-0.012em",
          color: "#FFFFFF",
          textShadow: "0 10px 70px rgba(0,14,48,0.35)",
          whiteSpace: "pre",
        }}
      >
        {LINES.map((line, li) => (
          <div key={li}>
            {Array.from(line).map((ch, ci) => {
              const index = glyph++;
              return (
                <Glyph
                  key={`${li}-${ci}`}
                  char={ch}
                  t={instant ? start + 99 : t}
                  start={start}
                  index={index}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export { CHAR_COUNT };
