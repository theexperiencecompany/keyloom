"use client";
import { useEffect, useMemo } from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import { type Beat, buildThread } from "../_imessage-thread/build";
import { Phone } from "../_imessage-thread/Phone";
import { Thread } from "../_imessage-thread/Thread";
import { ALLO, loadAllo } from "./fonts";

export type PhoneAdProps = {
  /** Words wrapped in *asterisks* take the accent colour. A newline forces a break. */
  caption: string;
  /** The finished conversation: two or three beats of about six words. */
  beats: Beat[];
  contactName: string;
  /** Path under public/imessage-thread/. */
  contactAvatar: string;
  clipStyle?: ClipStyle;
};

const PHONE_W = 390;

// Fractions of the frame's width, so every size keeps the same look.
const PHONE_WIDTH = 0.78;
const CAPTION_SIZE = 0.128;
const CAPTION_WIDTH = 0.88;
const PHONE_GAP = 0.055;
/** Fraction of the frame's height above the caption. */
const TOP = 0.06;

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

/** A still ad: one line on white, over an iPhone showing a finished iMessage chat that runs off the bottom. */
export const PhoneAd: React.FC<PhoneAdProps> = ({
  caption,
  beats,
  contactName,
  contactAvatar,
  clipStyle,
}) => {
  const { width, height, fps } = useVideoConfig();
  const built = useMemo(() => buildThread(beats), [beats]);
  useEffect(() => {
    void loadAllo();
  }, []);
  const s = resolveClipStyle(clipStyle, {
    background: "#FFFFFF",
    color: "#0B0B0F",
    fontFamily: ALLO,
    accent: "#0088FF",
  });
  const scale = (width * PHONE_WIDTH) / PHONE_W;

  return (
    <AbsoluteFill
      style={{
        background: s.background,
        alignItems: "center",
        overflow: "hidden",
        paddingTop: height * TOP,
      }}
    >
      <div
        style={{
          maxWidth: width * CAPTION_WIDTH,
          textAlign: "center",
          textWrap: "balance",
          whiteSpace: "pre-line",
          fontFamily: s.fontFamily,
          fontWeight: 700,
          fontSize: width * CAPTION_SIZE,
          lineHeight: 1.02,
          letterSpacing: "-0.035em",
          color: s.color,
        }}
      >
        <Caption text={caption} accent={s.accent} />
      </div>
      <div
        style={{
          marginTop: width * PHONE_GAP,
          width: PHONE_W * scale,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: PHONE_W,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <Freeze frame={Math.ceil(built.end * fps)}>
            <Phone shadow={false} time={built.clock[0]?.time ?? "9:41"}>
              <Thread
                script={built.items}
                contactName={contactName}
                contactAvatar={contactAvatar}
                look="ios26"
                anchor="top"
              />
            </Phone>
          </Freeze>
        </div>
      </div>
    </AbsoluteFill>
  );
};
