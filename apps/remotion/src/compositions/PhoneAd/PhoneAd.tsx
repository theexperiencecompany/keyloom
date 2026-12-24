"use client";
import { useEffect } from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import type { Beat } from "../_imessage-thread/build";
import { CallToAction, type PhoneAdCta } from "./CallToAction";
import { type ChatApp, ChatScreen } from "./ChatScreen";
import { ALLO, loadAllo } from "./fonts";
import { Orbit } from "./Orbit";

export type PhoneAdProps = {
  /** Words wrapped in *asterisks* take the accent colour. A newline forces a break. */
  caption: string;
  /** The finished conversation: two or three beats of about six words. */
  beats: Beat[];
  contactName: string;
  /** Path under public/imessage-thread/. */
  contactAvatar: string;
  /** Which chat apps show the conversation. The first is the front phone; one or two more lean out behind it. */
  apps: [ChatApp, ...ChatApp[]];
  /** Up to eight files under public/phone-ad/icons/. They circle one phone; with several phones they sit in a row under the caption. */
  icons: string[];
  cta: PhoneAdCta;
  clipStyle?: ClipStyle;
};

const PHONE_W = 390;

interface Frame {
  /** Clear space above the caption and below the call to action, as fractions of the height. */
  top: number;
  bottom: number;
  /** Fraction of the width. */
  phoneWidth: number;
}

const FEED: Frame = { top: 0.055, bottom: 0.045, phoneWidth: 0.6 };
/** Stories and Reels draw their own controls over the top and bottom of a 9:16 frame. */
const STORY: Frame = { top: 0.14, bottom: 0.18, phoneWidth: 0.6 };
const STORY_RATIO = 1.5;

// Fractions of the frame's width.
const CAPTION_MAX_SIZE = 0.128;
const CAPTION_WIDTH = 0.88;
const PHONE_GAP = 0.045;
const CTA_GAP = 0.02;
const ROW_ICON = 0.085;
const ROW_GAP = 0.03;

// Where the phones behind the front one lean, relative to its own width.
const SIDE_PHONES = [
  { shift: -0.66, tilt: -7 },
  { shift: 0.66, tilt: 7 },
];
const SIDE_SCALE = 0.9;
/** Several phones share the width, so each is smaller. */
const GROUP_SCALE = 0.8;
/** Allo Bold's average advance, in em, at the caption's tracking. */
const CAPTION_CHAR_EM = 0.43;

/** The largest size at which the caption's longest line still fits. */
function captionSize(caption: string): number {
  const longest = Math.max(
    ...caption.split("\n").map((line) => line.replace(/\*/g, "").length),
  );
  return Math.min(
    CAPTION_MAX_SIZE,
    CAPTION_WIDTH / (longest * CAPTION_CHAR_EM),
  );
}

function Caption({ text, accent }: { text: string; accent: string }) {
  return text.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith("*") ? (
      <span key={`${i}-${part}`} style={{ color: accent }}>
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}

/** A still ad: one line on white, an iPhone with a finished iMessage chat, app icons in orbit, and what to do next. */
export const PhoneAd: React.FC<PhoneAdProps> = ({
  caption,
  beats,
  contactName,
  contactAvatar,
  apps,
  icons,
  cta,
  clipStyle,
}) => {
  const { width, height } = useVideoConfig();
  useEffect(() => {
    void loadAllo();
  }, []);
  const s = resolveClipStyle(clipStyle, {
    background: "#FFFFFF",
    color: "#0B0B0F",
    fontFamily: ALLO,
    accent: "#00BBFF",
  });
  const frame = height / width > STORY_RATIO ? STORY : FEED;
  const fontSize = captionSize(caption) * width;
  const lineHeight = 1.04;
  const captionHeight = caption.split("\n").length * fontSize * lineHeight;
  const isGroup = apps.length > 1;
  const scale =
    (width * frame.phoneWidth * (isGroup ? GROUP_SCALE : 1)) / PHONE_W;
  const phoneTop = height * frame.top + captionHeight + width * PHONE_GAP;
  const phoneWidth = PHONE_W * scale;
  const screen = (app: ChatApp) => (
    <div
      style={{
        width: PHONE_W,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      }}
    >
      <ChatScreen
        app={app}
        beats={beats}
        contactName={contactName}
        contactAvatar={contactAvatar}
      />
    </div>
  );

  return (
    <AbsoluteFill
      style={{ background: s.background, fontFamily: s.fontFamily }}
    >
      <Orbit
        icons={isGroup ? [] : icons}
        phoneTop={phoneTop}
        phoneWidth={phoneWidth}
        accent={s.accent}
      />
      <AbsoluteFill
        style={{
          alignItems: "center",
          padding: `${height * frame.top}px 0 ${height * frame.bottom}px`,
        }}
      >
        <div
          style={{
            height: captionHeight,
            textAlign: "center",
            whiteSpace: "pre",
            fontWeight: 700,
            fontSize,
            lineHeight,
            letterSpacing: "-0.035em",
            color: s.color,
          }}
        >
          <Caption text={caption} accent={s.accent} />
        </div>
        {isGroup && (
          <div
            style={{
              display: "flex",
              gap: width * 0.025,
              marginTop: width * ROW_GAP,
            }}
          >
            {icons.map((icon) => (
              <Img
                key={icon}
                src={staticFile(`phone-ad/icons/${icon}`)}
                style={{ width: width * ROW_ICON, height: width * ROW_ICON }}
              />
            ))}
          </div>
        )}
        <div
          style={{
            position: "relative",
            marginTop: width * PHONE_GAP,
            width: "100%",
            flex: 1,
            minHeight: 0,
            overflow: "hidden",
            maskImage: "linear-gradient(180deg, #000 86%, transparent 100%)",
          }}
        >
          {SIDE_PHONES.map(({ shift, tilt }, i) => {
            const app = apps[i + 1];
            return app ? (
              <div
                key={app}
                style={{
                  position: "absolute",
                  left: (width - phoneWidth) / 2 + shift * phoneWidth,
                  top: phoneWidth * 0.16,
                  width: phoneWidth,
                  transform: `rotate(${tilt}deg) scale(${SIDE_SCALE})`,
                  transformOrigin: "top center",
                }}
              >
                {screen(app)}
              </div>
            ) : null;
          })}
          <div
            style={{
              position: "absolute",
              left: (width - phoneWidth) / 2,
              top: 0,
              width: phoneWidth,
            }}
          >
            {screen(apps[0])}
          </div>
        </div>
        <div style={{ marginTop: width * CTA_GAP }}>
          <CallToAction cta={cta} color={s.color} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
