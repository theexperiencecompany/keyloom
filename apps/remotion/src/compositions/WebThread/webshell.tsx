"use client";

import { Easing, Img, interpolate, staticFile } from "remotion";
import { useDesignFrame } from "../../use-design-frame";

/**
 * Presentational shell mirroring the GAIA web chat, with values measured from
 * the running app (apps/web dev fixture at 1280×720):
 *
 *  • column          760px max-width, padding 32/24/40, Inter
 *  • bubble          padding 8px 20px, radius 20px, line-height 24px, 16px
 *  • user            #00bbff, black text, avatar 32px to the right
 *  • bot             #27272a, #f4f4f5 text, 30px GAIA logo on the left
 *  • tails           20×18 clip-path cutout (globals.css .imessage-bubble::before)
 *  • loading         pl-46, wave bars + shimmer gradient
 *  • tools           pl-43, 28px icon tiles, "Used N tools", rail + 12/11px labels
 *  • composer        rounded-3xl #27272a, placeholder, + / mic / send
 */

export const PAGE_BG = "#0f1014";
export const ZINC_800 = "#27272a";
export const ZINC_100 = "#f4f4f5";
export const ZINC_400 = "#a1a1aa";
export const ZINC_500 = "#71717a";
export const ZINC_600 = "#52525b";
const USER_BLUE = "#00bbff";

export const BUBBLE_PAD = "10px 22px";
export const BUBBLE_RADIUS = 24;
export const BUBBLE_LINE = 30;

export function popIn(enterFrames: number) {
  const s = interpolate(Math.max(0, enterFrames), [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return { opacity: Math.min(1, s * 2), transform: `scale(${0.6 + 0.4 * s})` };
}

function Tail({ flip, color }: { flip?: boolean; color: string }) {
  const d = flip
    ? "M 0 0 L 0 2 A 16 16 0 0 0 16 18 L 20 18 L 20 17.54 A 10 10 0 0 1 13 8 L 13 0 Z"
    : "M 20 0 L 20 2 A 16 16 0 0 1 4 18 L 0 18 L 0 17.54 A 10 10 0 0 0 7 8 L 7 0 Z";
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        bottom: 0,
        [flip ? "right" : "left"]: -7,
        width: 20,
        height: 18,
        backgroundColor: color,
        clipPath: `path("${d}")`,
      }}
    />
  );
}

export function UserBubble({
  text,
  enterFrames,
  reaction,
}: {
  text: string;
  enterFrames: number;
  reaction?: string;
}) {
  const s = popIn(enterFrames);
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 2,
          maxWidth: "88%",
        }}
      >
        <div
          style={{
            position: "relative",
            transformOrigin: "bottom right",
            ...s,
          }}
        >
          <div
            className="imessage-bubble imessage-from-me"
            style={{
              wordWrap: "break-word",
              lineHeight: `${BUBBLE_LINE}px`,
              position: "relative",
              padding: BUBBLE_PAD,
              borderRadius: BUBBLE_RADIUS,
              background: USER_BLUE,
              color: "#000",
              fontSize: 16,
              // GAIA caps the user text at 30vw (384px at 1280) + 40px padding.
              maxWidth: 424,
            }}
          >
            <div style={{ maxWidth: 384 }}>{text}</div>
            <Tail flip color={USER_BLUE} />
          </div>
          {reaction && <GaiaReaction emoji={reaction} />}
        </div>
        {/* Real app renders the signed-in user's avatar to the right. */}
        <div style={{ width: 50, height: 40, flexShrink: 0 }}>
          <Img
            src={staticFile("gaia-web/default-avatar.webp")}
            style={{
              width: 40,
              height: 40,
              borderRadius: 9999,
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function BotBubble({
  text,
  enterFrames,
}: {
  text: string;
  enterFrames: number;
}) {
  const s = popIn(enterFrames);
  return (
    <div
      style={{ display: "flex", justifyContent: "flex-start", width: "100%" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          maxWidth: "88%",
        }}
      >
        <Img
          src={staticFile("gaia-web/logo.webp")}
          style={{
            width: 38,
            height: 38,
            flexShrink: 0,
            objectFit: "contain",
            display: "block",
          }}
        />
        <div
          style={{
            position: "relative",
            transformOrigin: "bottom left",
            ...s,
          }}
        >
          <div
            className="imessage-bubble imessage-from-them"
            style={{
              wordWrap: "break-word",
              lineHeight: `${BUBBLE_LINE}px`,
              position: "relative",
              padding: BUBBLE_PAD,
              borderRadius: BUBBLE_RADIUS,
              background: ZINC_800,
              color: ZINC_100,
              fontSize: 20,
              maxWidth: "100%",
              whiteSpace: "pre-wrap",
            }}
          >
            {text}
            <Tail color={ZINC_800} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * GAIA's WaveSpinnerSquare: a 3×3 grid of 6px #00bbff squares, 2px gaps,
 * fading on a diagonal sweep (`waveDiagTLAnimation`, 0.7s ease-out, infinite).
 * Delays run 0/.12/.24 · .12/.24/.36 · .24/.36/.48, top-left → bottom-right.
 */
function WaveSpinnerSquare() {
  const frame = useDesignFrame();
  const DELAYS = [0, 0.12, 0.24, 0.12, 0.24, 0.36, 0.24, 0.36, 0.48];
  const PERIOD = 0.7;
  const t = frame / 60;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 6px)",
        gap: 2,
        width: "fit-content",
        flexShrink: 0,
      }}
    >
      {DELAYS.map((delay, i) => {
        const phase = ((((t - delay) % PERIOD) + PERIOD) % PERIOD) / PERIOD;
        // keyframes: 0%/100% opacity 1, 50% opacity 0
        const opacity = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
        return (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              background: "#00bbff",
              opacity,
              display: "block",
            }}
          />
        );
      })}
    </div>
  );
}

/** GAIA LoadingIndicator: spinner + shimmer sweep text. */
export function LoadingRow({
  text,
  enterFrames,
}: {
  text: string;
  enterFrames: number;
}) {
  const frame = useDesignFrame();
  const o = interpolate(Math.max(0, enterFrames), [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pos = ((frame * 2.2) % 200) - 100;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        paddingLeft: 46,
        paddingTop: 2,
        opacity: o,
      }}
    >
      <WaveSpinnerSquare />
      <span
        style={{
          fontSize: 17,
          fontWeight: 500,
          backgroundImage:
            "linear-gradient(90deg, rgb(255 255 255 / 0.3) 20%, rgb(255 255 255) 50%, rgb(255 255 255 / 0.3) 80%)",
          backgroundSize: "200% 100%",
          backgroundPosition: `${pos}% 0`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {text || "GAIA is thinking…"}
      </span>
    </div>
  );
}

export type WebToolRow = {
  /** Public path under gaia-web/icons. */
  icon: string;
  label: string;
  /** Category shown under the label (GAIA capitalizes it: "Googlecalendar"). */
  sub?: string;
};

/**
 * GAIA's tool icon tile (`getToolCategoryIcon`): a rounded-lg plate with the
 * category's background colour and the logo inset by 4px, its raster corners
 * rounded at 18% (AutoInvertIcon).
 */
export function IconTile({
  src,
  size = 21,
  bg = "#3f3f46",
}: {
  src: string;
  size?: number;
  bg?: string;
}) {
  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        borderRadius: 8,
        padding: 4,
        flexShrink: 0,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 8,
          background: bg,
        }}
      />
      <Img
        src={src}
        style={{
          position: "relative",
          width: size,
          height: size,
          objectFit: "contain",
          borderRadius: "18%",
          display: "block",
        }}
      />
    </span>
  );
}

/** GAIA UnifiedToolThread: stacked icons + "Used N tools", expandable rows. */
export function ToolThread({
  title,
  rows,
  enterFrames,
  expanded,
  expandProgress,
}: {
  title: string;
  rows: WebToolRow[];
  enterFrames: number;
  expanded: boolean;
  /** 0..1 reveal for the expanded rows (frame-driven). */
  expandProgress: number;
}) {
  const o = interpolate(Math.max(0, enterFrames), [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ paddingLeft: 43, opacity: o }}>
      <div style={{ maxWidth: 560 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 32,
          }}
        >
          {/* Stacked category icons overlap by 8px, alternating tilt. */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: 78,
              flexShrink: 0,
            }}
          >
            {rows.map((r, i) => (
              <span
                key={i}
                style={{
                  width: 34,
                  height: 34,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginLeft: i === 0 ? 0 : -8,
                  transform: `rotate(${i % 2 === 0 ? "8deg" : "-8deg"})`,
                  zIndex: i,
                  flexShrink: 0,
                }}
              >
                <IconTile src={staticFile(`gaia-web/icons/${r.icon}`)} />
              </span>
            ))}
          </div>
          <span
            style={{
              marginLeft: 26,
              fontSize: 15,
              fontWeight: 500,
              color: ZINC_500,
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
          <svg
            width={18}
            height={18}
            viewBox="0 0 24 24"
            fill="none"
            style={{
              marginLeft: 8,
              color: ZINC_500,
              transform: `rotate(${expanded ? 180 : 0}deg)`,
            }}
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {expandProgress > 0.001 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              opacity: expandProgress,
            }}
          >
            {rows.map((r, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "stretch",
                  gap: 10,
                  overflow: "hidden",
                  maxHeight: 56 * expandProgress,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      minWidth: 28,
                      minHeight: 28,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IconTile src={staticFile(`gaia-web/icons/${r.icon}`)} />
                  </div>
                  {i < rows.length - 1 && (
                    <div
                      style={{
                        width: 1,
                        flex: 1,
                        minHeight: 18,
                        background: "#3f3f46",
                      }}
                    />
                  )}
                </div>
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    paddingTop: 5,
                    paddingBottom: 10,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <p
                      style={{
                        fontSize: 15,
                        fontWeight: 500,
                        color: ZINC_400,
                        margin: 0,
                        lineHeight: "16px",
                      }}
                    >
                      {r.label}
                    </p>
                    <svg
                      width={14}
                      height={14}
                      viewBox="0 0 24 24"
                      fill="none"
                      style={{ color: ZINC_500, flexShrink: 0 }}
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  {r.sub && (
                    <p
                      style={{
                        fontSize: 13,
                        lineHeight: "17px",
                        color: ZINC_600,
                        margin: "1px 0 0",
                      }}
                    >
                      {r.sub}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** GAIA MessageReactions tapback badge (34px, zinc-700, 2px page ring). */
export function GaiaReaction({ emoji }: { emoji: string }) {
  const frame = useDesignFrame();
  const s = interpolate(Math.max(0, frame), [0, 12], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      role="group"
      aria-label="Reactions"
      style={{
        position: "absolute",
        zIndex: 10,
        top: -26,
        left: -22,
        transform: `scale(${s})`,
        transformOrigin: "right bottom",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 34,
          minWidth: 34,
          borderRadius: 9999,
          background: "#3f3f46",
          boxShadow: `0 0 0 2px ${PAGE_BG}`,
          fontSize: 15,
          lineHeight: 1,
        }}
      >
        {emoji}
      </div>
      <span
        aria-hidden
        style={{
          position: "absolute",
          borderRadius: 9999,
          background: "#3f3f46",
          width: 10,
          height: 10,
          top: 24.5,
          right: -0.5,
        }}
      />
      <span
        aria-hidden
        style={{
          position: "absolute",
          borderRadius: 9999,
          background: "#3f3f46",
          width: 5.3,
          height: 5.3,
          top: 32.8,
          right: -4.8,
        }}
      />
    </div>
  );
}

/**
 * GAIA composer, replicated from Composer.tsx / ComposerInput / ComposerToolbar
 * (`rounded-3xl bg-zinc-800 px-1 pt-1 pb-2`, placeholder, + / mic / send).
 */
export function Composer({
  width = 356,
  draft,
}: {
  width?: number;
  draft?: string;
}) {
  const hasDraft = !!draft;
  return (
    <div style={{ width, display: "flex", flexDirection: "column" }}>
      <div
        style={{
          position: "relative",
          borderRadius: 24,
          background: ZINC_800,
          padding: "4px 4px 12px",
        }}
      >
        <div
          style={{
            padding: "8px 12px",
            fontSize: 17,
            lineHeight: "26px",
            fontWeight: 300,
            color: hasDraft ? ZINC_100 : ZINC_500,
            minHeight: 24,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {hasDraft
            ? draft
            : "What can I do for you today? (Type '/' for tools)"}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "4px 8px 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9999,
                background: "#3f3f46",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: ZINC_400,
                fontSize: 18,
                lineHeight: 1,
              }}
            >
              +
            </div>
            {/* Tools / integrations button, second in the real toolbar. */}
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9999,
                background: "#3f3f46",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M14.7 6.3a4 4 0 105.6 5.6l-9 9a2 2 0 01-2.8-2.8l9-9z"
                  stroke={ZINC_400}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9999,
                background: "#3f3f46",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3v18M7 8v8M17 8v8M3 11v2M21 11v2"
                  stroke={ZINC_400}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9999,
                background: "#3f3f46",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 19V5M5 12l7-7 7 7"
                  stroke={ZINC_400}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
