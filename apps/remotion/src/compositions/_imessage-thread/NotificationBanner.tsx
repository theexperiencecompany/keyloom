// iOS 26 notification banner: a Liquid Glass slab that drops in under the Dynamic Island,
// shows the sender's icon, name, message and "now", then lifts away again.
import { Easing, interpolate, spring } from "remotion";
import { DESIGN_FPS, useDesignFrame } from "../../use-design-frame";
import { threadAsset } from "./asset";
import { SF_TEXT, tracking } from "./fonts";
import { SCREEN_W } from "./Phone";
import { EmojiText, Img } from "./parts";
import type { ThreadItem } from "./types";

type BannerItem = Extract<ThreadItem, { kind: "banner" }>;

const INSET = 12;
const TOP = 52;
const RADIUS = 26;
const ICON = 38;
const ICON_RADIUS = 9;
const TRAVEL = 150;
const SLIDE_OUT_SECONDS = 0.42;
const SLIDE_IN_FRAMES = 30;

export function NotificationBanner({ item }: { item: BannerItem }) {
  const frame = useDesignFrame();
  const t = frame / DESIGN_FPS;
  if (t < item.at || t >= item.until) return null;

  const enter = spring({
    frame: frame - Math.round(item.at * DESIGN_FPS),
    fps: DESIGN_FPS,
    config: { damping: 15, stiffness: 160, mass: 0.9 },
    durationInFrames: SLIDE_IN_FRAMES,
  });
  const leave = interpolate(
    t,
    [item.until - SLIDE_OUT_SECONDS, item.until],
    [0, 1],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const y = -TRAVEL * (1 - enter) - TRAVEL * leave;
  const scale = 0.94 + 0.06 * Math.min(1, enter) - 0.04 * leave;

  return (
    <div
      style={{
        position: "absolute",
        top: TOP,
        left: INSET,
        width: SCREEN_W - INSET * 2,
        boxSizing: "border-box",
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "13px 16px 13px 14px",
        borderRadius: RADIUS,
        fontFamily: SF_TEXT,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.93) 0%, rgba(247,247,250,0.9) 100%)",
        backdropFilter: "blur(30px) saturate(1.8)",
        boxShadow: [
          "0 0 0 0.5px rgba(0,0,0,0.1)",
          "inset 0 1px 0.5px rgba(255,255,255,0.95)",
          "inset 0 -1px 1px rgba(255,255,255,0.6)",
          "0 2px 6px rgba(0,0,0,0.08)",
          "0 14px 36px rgba(0,0,0,0.2)",
        ].join(", "),
        opacity: 1 - 0.3 * leave,
        transform: `translateY(${y}px) scale(${scale})`,
        transformOrigin: "50% 0%",
      }}
    >
      <Img
        src={threadAsset(item.avatar)}
        style={{
          flexShrink: 0,
          width: ICON,
          height: ICON,
          borderRadius: ICON_RADIUS,
          objectFit: "cover",
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: 15,
              lineHeight: "20px",
              fontWeight: 600,
              letterSpacing: tracking(15),
              color: "#000",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {item.sender}
          </span>
          <span
            style={{
              flexShrink: 0,
              fontSize: 13,
              lineHeight: "20px",
              letterSpacing: tracking(13),
              color: "rgba(60,60,67,0.6)",
            }}
          >
            now
          </span>
        </div>
        <div
          style={{
            fontSize: 15,
            lineHeight: "20px",
            letterSpacing: tracking(15),
            color: "#000",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          <EmojiText text={item.text} />
        </div>
      </div>
    </div>
  );
}
