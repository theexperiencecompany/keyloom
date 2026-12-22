"use client";

import { cn } from "@workspace/ui/lib/utils";
import { Img, staticFile } from "remotion";
import type { ClipStyleDefaults } from "../../../clip-style";
import { asset } from "../../../lib/asset";
import {
  BouncingDots,
  BubbleEnter,
  DoodleTiles,
  DotsToMessage,
  WhatsAppReaction,
} from "../bubbles";
import { ChatStatusBar, HomeIndicator, STATUS_BAR_H } from "../chrome";
import { CameraIcon, EmojiIcon, MicIcon } from "../icons";
import { DocumentBubble, PhotoBubble, VoiceBubble } from "../media";
import { curvedThread } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * WhatsApp (iOS) — measured at 375pt, scaled by `designWidth / 375`.
 *
 *  bubble      radius 8, pad 6/9/7/10, 17pt text / 22pt line
 *  tail        single curved wick merged into the body (same fill, overlapped)
 *  meta        inline, baseline-locked to the last text line, #667781
 *  reaction    24pt white pill, 12pt radius, 0 1 3 rgba(0,0,0,.08), left 10,
 *              hanging 12pt past the bubble bottom, no tail
 *  composer    44pt bar · + · pill 44 · emoji · camera · mic
 * ========================================================================= */

type Props = {
  messages: ChatMessageItem[];
  title?: string;
  headerAvatar?: string;
  clip: ClipStyleDefaults;
  theme?: "light" | "dark";
  /** Logical width the scene is laid out at (375 = phone reference). */
  designWidth?: number;
  embedded?: boolean;
};

export function WhatsAppDemo({
  messages,
  title,
  headerAvatar,
  clip,
  theme = "light",
  designWidth = 375,
  embedded = false,
}: Props) {
  const K = designWidth / 375;
  const u = (n: number) => n * K;

  const dark = theme === "dark";
  const bg = clip.background;
  const chromeBg = dark ? "#1F2C34" : "#F7F7F7";
  const myBubble = dark ? "#005C4B" : "#D9FDD3";
  const theirBubble = dark ? "#1F2C34" : "#FFFFFF";
  const textColor = clip.color;
  const metaColor = dark ? "rgba(233,237,239,.6)" : "#667781";
  const accent = "#007AFF";
  const fontStack = clip.fontFamily;

  // Device chrome only at phone scale: the 16:9 crop is a desktop-style frame.
  const isPhone = designWidth < 420;
  const grouped = curvedThread(messages);
  const anyoneTyping = messages.some((m) => m.typing);

  const meta = (m: ChatMessageItem, isMe: boolean) => {
    if (!m.time && !m.ticks) return undefined;
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: u(3),
          fontSize: u(11),
          lineHeight: `${u(14)}px`,
          color: metaColor,
          whiteSpace: "nowrap",
        }}
      >
        {m.time ?? ""}
        {isMe && m.ticks && <Ticks state={m.ticks} size={u(15)} />}
      </span>
    );
  };

  return (
    <div
      className="flex h-full flex-col"
      style={{ background: bg, fontFamily: fontStack, color: textColor }}
    >
      {embedded ? (
        <div
          style={{ height: STATUS_BAR_H, flexShrink: 0, background: chromeBg }}
        />
      ) : (
        isPhone && (
          <ChatStatusBar
            time="9:41"
            width={designWidth}
            background={chromeBg}
          />
        )
      )}

      {/* Nav bar */}
      <div
        className="flex shrink-0 items-center"
        style={{
          background: chromeBg,
          padding: `${u(6)}px ${u(8)}px`,
          gap: u(8),
        }}
      >
        <svg width={u(12)} height={u(20)} viewBox="0 0 12 20" fill="none">
          <path
            d="M10 2 2 10l8 8"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <Img
          src={asset(headerAvatar) ?? ""}
          crossOrigin="anonymous"
          alt=""
          style={{
            width: u(36),
            height: u(36),
            borderRadius: 9999,
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: u(17),
              fontWeight: 600,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title ?? "GAIA"}
          </div>
          <div
            style={{
              fontSize: u(13),
              color: anyoneTyping ? "#25D366" : metaColor,
              marginTop: u(1),
            }}
          >
            {anyoneTyping ? "typing…" : "online"}
          </div>
        </div>
        <svg width={u(26)} height={u(18)} viewBox="0 0 26 18" fill="none">
          <rect
            x="1"
            y="1"
            width="17"
            height="16"
            rx="4.5"
            stroke={accent}
            strokeWidth="1.9"
          />
          <path
            d="M19.4 6.6 24.4 3.6c.4-.2.9.1.9.6v9.6c0 .5-.5.8-.9.6l-5-3z"
            stroke={accent}
            strokeWidth="1.9"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
        <svg width={u(20)} height={u(20)} viewBox="0 0 22 22" fill="none">
          <path
            d="M5.9 2.2c.9-.9 2.3-.8 3.1.2l1.7 2.1c.6.8.6 1.9-.1 2.6l-.9.9c-.3.3-.3.8-.1 1.2 1 1.8 2.5 3.3 4.3 4.3.4.2.9.2 1.2-.1l.9-.9c.7-.7 1.8-.7 2.6-.1l2.1 1.7c1 .8 1.1 2.2.2 3.1l-1.1 1.1c-1 1-2.5 1.5-3.9 1.1C9.4 18.3 3.7 12.6 2.6 6.1c-.4-1.4.1-2.9 1.1-3.9l1.1-1.1z"
            stroke={accent}
            strokeWidth="1.9"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        style={{ height: StyleHairline, background: "rgba(60,60,67,.18)" }}
      />

      {/* Thread */}
      <div
        className="relative flex flex-1 flex-col overflow-y-auto"
        style={{
          scrollbarWidth: "none",
          gap: u(4),
          backgroundColor: bg,
          padding: `${u(4)}px ${u(14)}px ${u(28)}px`,
        }}
      >
        <DoodleTiles
          src={staticFile("whatsapp-doodle.png")}
          tileW={404}
          tileH={695}
          cols={4}
          rows={2}
          opacity={0.55}
        />
        <div
          className="relative flex flex-1 flex-col"
          style={{
            gap: embedded ? u(12) : u(4),
            zIndex: 1,
            justifyContent: embedded ? "flex-start" : "flex-end",
            paddingTop: embedded ? u(14) : 0,
            minHeight: 0,
          }}
        >
          {grouped.map((group, gi) => {
            const isMe = group.from === "me";
            return (
              <div
                key={gi}
                className={cn(
                  "flex flex-col",
                  isMe ? "items-end" : "items-start",
                )}
                style={{ gap: u(2) }}
              >
                {group.items.map((m, i) => {
                  const isLast = i === group.items.length - 1;
                  const bubbleBg = isMe ? myBubble : theirBubble;
                  return (
                    <BubbleEnter
                      key={m.id ?? `${gi}-${i}`}
                      enterFrames={m.enterFrames}
                      from={group.from}
                      maxWidth={embedded ? "90%" : undefined}
                    >
                      <div style={{ position: "relative" }}>
                        {m.image ? (
                          <PhotoBubble
                            src={m.image}
                            time={m.time}
                            caption={m.text}
                            forwarded={m.forwarded}
                            outgoing={isMe}
                            radius={u(8)}
                            scale={K}
                            dark={dark}
                          />
                        ) : m.voice ? (
                          <VoiceBubble
                            seconds={m.voice}
                            time={m.time}
                            outgoing={isMe}
                            radius={u(8)}
                            scale={K}
                            platform="whatsapp"
                          />
                        ) : m.document ? (
                          <DocumentBubble
                            name={m.document.name}
                            size={m.document.size}
                            time={m.time}
                            outgoing={isMe}
                            radius={u(8)}
                            scale={K}
                          />
                        ) : (
                          <DotsToMessage
                            from={group.from}
                            tail={isLast}
                            background={bubbleBg}
                            tailColor={bubbleBg}
                            color={textColor}
                            dotsColor={metaColor}
                            text={m.text}
                            typing={!!m.typing}
                            revealFrames={m.revealFrames}
                            puffs={false}
                            tailShape="whatsapp"
                            radius={u(8)}
                            padding={`${u(6)}px ${u(9)}px ${u(7)}px ${u(10)}px`}
                            fontSize={u(17)}
                            lineHeight={u(22)}
                            meta={m.typing ? undefined : meta(m, isMe)}
                            metaWidth={
                              m.typing
                                ? 0
                                : (m.time?.length ?? 0) * u(6.9) +
                                  (m.ticks ? u(18) : 0) +
                                  u(8)
                            }
                            metaRight={u(9)}
                            metaBottom={u(3)}
                            dots={
                              m.typing ? (
                                <BouncingDots color={metaColor} size={u(6)} />
                              ) : undefined
                            }
                          />
                        )}
                        {m.reaction && (
                          <WhatsAppReaction
                            emoji={m.reaction}
                            side={isMe ? "right" : "left"}
                            scale={K}
                            dark={dark}
                          />
                        )}
                      </div>
                    </BubbleEnter>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Composer */}
      <div
        className="flex shrink-0 items-center"
        style={{
          background: chromeBg,
          padding: `${u(6)}px ${u(8)}px ${u(8)}px`,
          gap: u(8),
        }}
      >
        <svg width={u(24)} height={u(24)} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5v14M5 12h14"
            stroke={accent}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            flex: 1,
            height: u(40),
            borderRadius: u(20),
            background: dark ? "#2A3942" : "#FFFFFF",
            display: "flex",
            alignItems: "center",
            padding: `0 ${u(12)}px`,
            gap: u(10),
          }}
        >
          <span
            style={{
              flex: 1,
              fontSize: u(17),
              color: "#8696A0",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            Message
          </span>
          <span style={{ color: "#54656F", display: "flex" }}>
            <EmojiIcon size={u(22)} />
          </span>
        </div>
        <span style={{ color: "#54656F", display: "flex" }}>
          <CameraIcon size={u(22)} />
        </span>
        <span style={{ color: "#54656F", display: "flex" }}>
          <MicIcon size={u(22)} />
        </span>
      </div>
      {isPhone && <HomeIndicator scale={K} background={chromeBg} />}
    </div>
  );
}

const StyleHairline = 0.5;

/** WhatsApp read/delivered ticks. Read = #53BDEB, otherwise meta grey. */
function Ticks({
  state,
  size,
}: {
  state: "sent" | "delivered" | "read";
  size: number;
}) {
  const color = state === "read" ? "#53BDEB" : "currentColor";
  const w = size;
  const h = size * 0.72;
  return (
    <svg width={w} height={h} viewBox="0 0 17 12" fill="none">
      <path
        d="M11.4 1.2 5.1 7.3 2.7 4.9 1.4 6.2 5.1 9.8 12.7 2.5Z"
        fill={color}
      />
      {state !== "sent" && (
        <path
          d="M16.4 1.2 10.1 7.3 9.2 6.4 7.9 7.7 10.1 9.8 17.7 2.5Z"
          fill={color}
          transform="translate(-1.2 .3)"
        />
      )}
    </svg>
  );
}
