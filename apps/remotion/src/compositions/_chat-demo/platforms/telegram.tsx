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
  TelegramReactionRow,
} from "../bubbles";
import { ChatStatusBar, HomeIndicator, STATUS_BAR_H } from "../chrome";
import { AttachmentIcon, EmojiIcon, MicIcon } from "../icons";
import { DocumentBubble, PhotoBubble, VoiceBubble } from "../media";
import { curvedThread } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * Telegram (iOS) — measured from "Telegram UI Screens.svg" at 375pt.
 *
 *  bubble      radius 18, pad 6/9/7/10, 17pt text / 22pt line
 *  tail        tall narrow wick merged into the body
 *  meta        inline on the last line, 11pt, green #2DA430 on outgoing
 *  reactions   INSIDE the bubble, left-aligned row under the text
 *  composer    paperclip #8E8E93 · pill 32 (#F7F7F7 + #D6D9DC) · mic
 * ========================================================================= */

type Props = {
  messages: ChatMessageItem[];
  title?: string;
  headerAvatar?: string;
  clip: ClipStyleDefaults;
  designWidth?: number;
  embedded?: boolean;
};

export function TelegramDemo({
  messages,
  title,
  headerAvatar,
  clip,
  designWidth = 375,
  embedded = false,
}: Props) {
  const K = designWidth / 375;
  const u = (n: number) => n * K;

  const chromeBg = "#F7F7F7";
  const blueOverlay = clip.background;
  const myBubble = "#D9FDD3";
  const theirBubble = "#FFFFFF";
  const textColor = clip.color;
  const metaColor = "#8E8E93";
  const myMeta = "#2DA430";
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
          color: isMe ? myMeta : metaColor,
          whiteSpace: "nowrap",
        }}
      >
        {m.time ?? ""}
        {isMe && m.ticks && <Checks read={m.ticks === "read"} size={u(15)} />}
      </span>
    );
  };

  return (
    <div
      className="flex h-full flex-col"
      style={{ fontFamily: fontStack, color: textColor, background: chromeBg }}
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
        <div className="flex items-center" style={{ color: accent, gap: u(4) }}>
          <svg width={u(10)} height={u(17)} viewBox="0 0 12 20" fill="none">
            <path
              d="M10 2 2 10l8 8"
              stroke={accent}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span style={{ fontSize: u(17), letterSpacing: "-0.01em" }}>
            Chats
          </span>
        </div>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontSize: u(17),
              fontWeight: 600,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: u(200),
            }}
          >
            {title ?? "GAIA"}
          </div>
          <div
            style={{
              fontSize: u(13),
              color: anyoneTyping ? accent : metaColor,
              marginTop: u(1),
            }}
          >
            {anyoneTyping ? "typing…" : "last seen recently"}
          </div>
        </div>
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
      </div>
      <div style={{ height: 0.5, background: "rgba(60,60,67,.18)" }} />

      {/* Thread */}
      <div
        className="relative flex flex-1 flex-col overflow-y-auto"
        style={{
          scrollbarWidth: "none",
          gap: u(4),
          backgroundColor: blueOverlay,
          padding: `${u(4)}px ${u(14)}px ${u(28)}px`,
        }}
      >
        <DoodleTiles
          src={staticFile("telegram-doodle.png")}
          tileW={480}
          tileH={752}
          cols={3}
          rows={2}
          opacity={0.5}
        />
        <div
          className="relative flex flex-1 flex-col"
          style={{
            gap: embedded ? u(12) : u(4),
            zIndex: 2,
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
                            radius={u(18)}
                            scale={K}
                          />
                        ) : m.voice ? (
                          <VoiceBubble
                            seconds={m.voice}
                            time={m.time}
                            outgoing={isMe}
                            radius={u(18)}
                            scale={K}
                            platform="telegram"
                          />
                        ) : m.document ? (
                          <DocumentBubble
                            name={m.document.name}
                            size={m.document.size}
                            time={m.time}
                            outgoing={isMe}
                            radius={u(18)}
                            scale={K}
                          />
                        ) : (
                          <DotsToMessage
                            from={group.from}
                            tail
                            background={bubbleBg}
                            tailColor={bubbleBg}
                            color={textColor}
                            dotsColor={metaColor}
                            text={m.text}
                            typing={!!m.typing}
                            revealFrames={m.revealFrames}
                            puffs={false}
                            tailShape="telegram"
                            radius={u(18)}
                            padding={`${u(6)}px ${u(9)}px ${u(7)}px ${u(10)}px`}
                            fontSize={u(17)}
                            lineHeight={u(22)}
                            meta={m.typing ? undefined : meta(m, isMe)}
                            metaWidth={
                              m.typing
                                ? 0
                                : (m.time?.length ?? 0) * u(6.4) +
                                  (m.ticks ? u(17) : 0) +
                                  u(8)
                            }
                            metaRight={u(9)}
                            metaBottom={u(3) + (m.reaction ? u(34) : 0)}
                            footer={
                              m.reaction ? (
                                <div
                                  style={{ display: "block", clear: "both" }}
                                >
                                  <TelegramReactionRow
                                    emoji={m.reaction}
                                    scale={K}
                                    outgoing={isMe}
                                  />
                                </div>
                              ) : undefined
                            }
                            dots={
                              m.typing ? (
                                <BouncingDots color={metaColor} size={u(6)} />
                              ) : undefined
                            }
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
        <span style={{ color: "#8E8E93", display: "flex" }}>
          <AttachmentIcon size={u(22)} />
        </span>
        <div
          style={{
            flex: 1,
            height: u(32),
            borderRadius: u(16),
            background: "#F7F7F7",
            border: "0.5px solid #D6D9DC",
            display: "flex",
            alignItems: "center",
            padding: `0 ${u(10)}px`,
            gap: u(8),
          }}
        >
          <span
            style={{
              flex: 1,
              fontSize: u(17),
              color: "#8E8E93",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            Message
          </span>
          <span style={{ color: "#8E8E93", display: "flex" }}>
            <EmojiIcon size={u(20)} />
          </span>
        </div>
        <span style={{ color: "#8E8E93", display: "flex" }}>
          <MicIcon size={u(22)} />
        </span>
      </div>
      {isPhone && <HomeIndicator scale={K} background={chromeBg} />}
    </div>
  );
}

/** Telegram read receipts: green #21C004 when read, grey otherwise. */
function Checks({ read, size }: { read: boolean; size: number }) {
  const color = read ? "#21C004" : "#8E8E93";
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 18 11" fill="none">
      <path
        d="M6.9 7.1 3.4 4 2.2 5.1 6.9 9.4 13.4 1.7 12.2 0.6Z"
        fill={color}
      />
      <path d="M12.4 7.1 9 4 7.8 5.1 12.4 9.4 18 1.7 16.8 0.6Z" fill={color} />
    </svg>
  );
}
