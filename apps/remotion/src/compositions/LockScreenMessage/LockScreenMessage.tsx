"use client";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useVideoConfig,
} from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import { proxyExternalImg } from "../../proxy-image";
import { useDesignFrame } from "../../use-design-frame";
import { loadSFPro, sf } from "../_imessage-thread/fonts";
import { StatusBar } from "../_imessage-thread/StatusBar";
import { CAMERA, FLASHLIGHT, FOCUS_LABEL, FOCUS_PERSON } from "./chrome-paths";

const MESSAGES_ICON_SRC = staticFile("message_icon.png");
const DEFAULT_WALLPAPER_SRC = "wallpaper.png";

// Layout is in iOS points on the 393 x 852 pt lock-screen Figma frame, scaled to the canvas.
const SCREEN_W = 393;
const SCREEN_H = 852;
const CARD_X = 18.5;
const CARD_TOP = 470;
const CARD_W = 356;
const CARD_H = 82;
const CARD_GAP = 10;
const ICON = 38;
const ICON_X = 12;
// Figma's 38 pt smooth-corner app-icon outline, relative to the icon's top-left.
const ICON_CLIP =
  "path('M0 12.8C0 8.32 0 6.079 0.8719 4.368C1.6389 2.863 2.8628 1.639 4.3681 0.872C6.0794 0 8.3196 0 12.8 0H25.2C29.6804 0 31.9206 0 33.6319 0.872C35.1372 1.639 36.3611 2.863 37.1281 4.368C38 6.079 38 8.32 38 12.8V25.2C38 29.68 38 31.921 37.1281 33.632C36.3611 35.137 35.1372 36.361 33.6319 37.128C31.9206 38 29.6804 38 25.2 38H12.8C8.3196 38 6.0794 38 4.3681 37.128C2.8628 36.361 1.6389 35.137 0.8719 33.632C0 31.921 0 29.68 0 25.2V12.8Z')";

/**
 * Resolve an asset path to a renderable URL:
 *   - data: / blob: URIs pass through unchanged
 *   - absolute http(s) URLs route through `/api/img/<encoded>` so the
 *     export canvas stays untainted
 *   - relative paths get `staticFile()`'d for the Remotion bundle server
 */
function resolveAsset(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (/^(data:|blob:)/i.test(src)) return src;
  if (/^https?:/i.test(src)) return proxyExternalImg(src);
  return staticFile(src.replace(/^\//, ""));
}

export type LockScreenMessageProps = {
  /** Big lock-screen clock, e.g. "9:41". */
  time: string;
  /** Date line above the clock, e.g. "Wednesday 7 September". */
  date: string;
  /** Wallpaper image — falls back to the bundled wallpaper.png. */
  wallpaper?: string;

  // Up to three notifications, newest on top. Empty slots — no sender and
  // no body — are skipped, so 1–3 cards render.
  n1Sender: string;
  n1Title?: string;
  n1Body: string;
  n1Time: string;
  n1Avatar?: string;

  n2Sender?: string;
  n2Title?: string;
  n2Body?: string;
  n2Time?: string;
  n2Avatar?: string;

  n3Sender?: string;
  n3Title?: string;
  n3Body?: string;
  n3Time?: string;
  n3Avatar?: string;

  /** Universal Style — base background and clock text color. */
  clipStyle?: ClipStyle;
};

type Notif = {
  sender: string;
  title?: string;
  body: string;
  time: string;
  avatar?: string;
};

// Frame offsets (design fps = 60).
const D_CLOCK = 0;
const D_NOTIF_START = 14;
const NOTIF_STAGGER = 5;

function collectNotifs(p: LockScreenMessageProps): Notif[] {
  const raw: Notif[] = [
    {
      sender: p.n1Sender,
      title: p.n1Title,
      body: p.n1Body,
      time: p.n1Time,
      avatar: p.n1Avatar,
    },
    {
      sender: p.n2Sender ?? "",
      title: p.n2Title,
      body: p.n2Body ?? "",
      time: p.n2Time ?? "",
      avatar: p.n2Avatar,
    },
    {
      sender: p.n3Sender ?? "",
      title: p.n3Title,
      body: p.n3Body ?? "",
      time: p.n3Time ?? "",
      avatar: p.n3Avatar,
    },
  ];
  return raw.filter((n) => n.sender.trim() !== "" || n.body.trim() !== "");
}

export const LockScreenMessage: React.FC<LockScreenMessageProps> = (props) => {
  const { time, date, wallpaper, clipStyle } = props;
  const frame = useDesignFrame();
  const { fps, width } = useVideoConfig();
  loadSFPro();

  const s = resolveClipStyle(clipStyle, {
    background: "#0c1018",
    color: "#ffffff",
    fontFamily: "",
    accent: "#ffffff",
  });

  const wallpaperSrc =
    resolveAsset(wallpaper) ?? staticFile(DEFAULT_WALLPAPER_SRC);
  const notifs = collectNotifs(props);
  const clockIn = interpolate(frame - D_CLOCK, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: s.background, overflow: "hidden" }}>
      <Img
        src={wallpaperSrc}
        alt=""
        crossOrigin="anonymous"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: SCREEN_W,
          height: SCREEN_H,
          transform: `scale(${width / SCREEN_W})`,
          transformOrigin: "top left",
          color: s.color,
        }}
      >
        <StatusBar time={time} island width={SCREEN_W} color="white" />
        <div style={{ opacity: clockIn }}>
          <div
            style={{
              ...sf(20, 600),
              letterSpacing: 0,
              position: "absolute",
              top: 103,
              width: SCREEN_W,
              textAlign: "center",
              lineHeight: "30px",
            }}
          >
            {date}
          </div>
          <div
            style={{
              ...sf(96, 600),
              position: "absolute",
              top: 124,
              width: SCREEN_W,
              textAlign: "center",
              lineHeight: "112px",
              transform: "scaleX(0.953)",
            }}
          >
            {time}
          </div>
        </div>
        {notifs.map((n, i) => (
          <NotificationCard
            key={i}
            notif={n}
            top={CARD_TOP + i * (CARD_H + CARD_GAP)}
            frame={frame - D_NOTIF_START - i * NOTIF_STAGGER}
            fps={fps}
          />
        ))}
        <BottomChrome />
      </div>
    </AbsoluteFill>
  );
};

function NotificationCard({
  notif,
  top,
  frame,
  fps,
}: {
  notif: Notif;
  top: number;
  frame: number;
  fps: number;
}) {
  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.9 },
  });
  const avatarSrc = resolveAsset(notif.avatar);
  const heading = notif.title?.trim() ? notif.title : notif.sender;
  return (
    <div
      style={{
        position: "absolute",
        left: CARD_X,
        top,
        width: CARD_W,
        minHeight: CARD_H,
        borderRadius: 22,
        background: "rgba(49,49,49,0.6)",
        backdropFilter: "blur(32px)",
        WebkitBackdropFilter: "blur(32px)",
        display: "flex",
        alignItems: "center",
        opacity: pop,
        transform: `translateY(${(1 - pop) * 22}px) scale(${0.94 + pop * 0.06})`,
        transformOrigin: "center bottom",
      }}
    >
      <Img
        src={avatarSrc ?? MESSAGES_ICON_SRC}
        alt=""
        style={{
          position: "absolute",
          left: ICON_X,
          top: (CARD_H - ICON) / 2,
          width: ICON,
          height: ICON,
          objectFit: "cover",
          clipPath: avatarSrc ? "circle(50%)" : ICON_CLIP,
        }}
      />
      <div style={{ marginLeft: 59.3, marginRight: 16, flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: 8,
            position: "relative",
            top: -1.1,
          }}
        >
          <span
            style={{
              ...sf(16, 600),
              lineHeight: "22px",
              color: "#fff",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {heading}
          </span>
          <span
            style={{
              ...sf(11.5, 400),
              color: "rgba(255,255,255,0.5)",
              position: "relative",
              top: -1.5,
              flexShrink: 0,
            }}
          >
            {notif.time}
          </span>
        </div>
        <div
          style={{
            ...sf(14.3, 400),
            lineHeight: "18.2px",
            color: "#EAEAEA",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {notif.body}
        </div>
      </div>
    </div>
  );
}

function BottomChrome() {
  return (
    <svg
      width={SCREEN_W}
      height={SCREEN_H}
      viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <path d={FLASHLIGHT} fill="white" />
      <path d={FOCUS_PERSON} fill="white" />
      <path d={FOCUS_LABEL} fill="white" />
      <path d={CAMERA} fill="white" />
      <rect x="129.5" y="840" width="134" height="6" rx="3" fill="white" />
    </svg>
  );
}
