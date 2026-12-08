import { Easing, interpolate } from "remotion";
import { OG_SANS, OG_TEXT } from "../fonts";

/**
 * The closing card. "signup now" assembles glyph by glyph in Aeonik — the same
 * blur language as the opening — on top of a Google search field that types the
 * domain, because that's the honest call to action: go and look it up.
 */

const HEADLINE = "signup now";
const DOMAIN = "heygaia.io";

const HEAD_SIZE = 128;
const HEAD_TOP = 330;
const BAR_TOP = 566;
const BAR_W = 900;
const BAR_H = 104;

const GLYPH_DURATION = 0.46;
const GLYPH_STAGGER = 0.028;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const range = (t: number, [a, b]: readonly [number, number]) =>
  clamp01((t - a) / (b - a));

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
        filter: p < 0.999 ? `blur(${(1 - p) * 10}px)` : undefined,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      {char === " " ? "\u00A0" : char}
    </span>
  );
}

/** The Google mark, four-colour, as shipped by Google's own sign-in button. */
function GoogleG({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function SignupOutro({ t }: { t: number }) {
  const headStart = 5.34;
  const barIn = range(t, [5.56, 5.84]);
  const barScale = 0.985 + 0.015 * Easing.out(Easing.cubic)(barIn);
  const barY = (1 - Easing.out(Easing.cubic)(barIn)) * 14;

  // Typed, not blurred — a search field should look typed into.
  const typed = Math.round(DOMAIN.length * range(t, [5.88, 6.28]));
  const caretOn = t < 6.28 ? true : Math.floor((t - 6.28) / 0.5) % 2 === 0;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: HEAD_TOP,
          textAlign: "center",
          fontFamily: OG_SANS,
          fontWeight: 600,
          fontSize: HEAD_SIZE,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          textShadow: "0 12px 60px rgba(0,12,40,0.4)",
          whiteSpace: "pre",
        }}
      >
        {Array.from(HEADLINE).map((ch, i) => (
          <Glyph key={i} char={ch} t={t} start={headStart} index={i} />
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: BAR_TOP + barY,
          width: BAR_W,
          height: BAR_H,
          transform: `translateX(-50%) scale(${barScale})`,
          opacity: barIn,
          borderRadius: BAR_H / 2,
          background: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          padding: "0 34px",
          gap: 22,
          boxShadow:
            "0 26px 70px -18px rgba(0,8,30,0.55), 0 2px 0 rgba(255,255,255,0.35) inset",
        }}
      >
        <GoogleG size={42} />
        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
          <span
            style={{
              fontFamily: OG_TEXT,
              fontSize: 46,
              fontWeight: 500,
              letterSpacing: "-0.012em",
              color: "#1F1F1F",
            }}
          >
            {DOMAIN.slice(0, typed)}
          </span>
          <span
            style={{
              width: 2,
              height: 48,
              marginLeft: 2,
              background: "#1F1F1F",
              opacity: typed < DOMAIN.length ? 1 : caretOn ? 1 : 0,
            }}
          />
        </div>
        <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden>
          <circle
            cx="10.5"
            cy="10.5"
            r="6.5"
            fill="none"
            stroke="#9AA0A6"
            strokeWidth="2"
          />
          <path
            d="M15.4 15.4 20 20"
            stroke="#9AA0A6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
