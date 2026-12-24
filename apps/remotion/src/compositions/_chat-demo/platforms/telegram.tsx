"use client";

import {
  ArrowLeft01Icon,
  Attachment01Icon,
  Mic01Icon,
  StickerIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@workspace/ui/lib/utils";
import { Img, staticFile } from "remotion";
import type { ClipStyleDefaults } from "../../../clip-style";
import { asset } from "../../../lib/asset";
import { WALLPAPER_GLASS } from "../../_imessage-thread/look";
import {
  BouncingDots,
  BubbleEnter,
  DoodleTiles,
  DotsToMessage,
  TelegramReactionRow,
} from "../bubbles";
import { chatScreen, Glass, ScrollEdge, SystemChrome } from "../chrome";
import { DocumentBubble, PhotoBubble, VoiceBubble } from "../media";
import { curvedThread } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * Telegram (iOS 26) — points of a 375 screen, scaled by `designWidth / 375`.
 * Liquid Glass header and composer float over the wallpaper.
 *
 *  bubble      radius 18, pad 6/9/7/10, 17pt text / 22pt line
 *  tail        tucked under the bubble's bottom corner
 *  meta        inline on the last line, 11pt, green #2DA430 on outgoing
 *  reactions   INSIDE the bubble, left-aligned row under the text
 *  chrome      42pt glass: back · name and status · photo, attach · field · mic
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

  const myBubble = "#D9FDD3";
  const theirBubble = "#FFFFFF";
  const textColor = clip.color;
  const metaColor = "#8E8E93";
  const myMeta = "#2DA430";
  const statusColor = "rgba(11,20,26,0.55)";

  const screen = chatScreen(designWidth, embedded);
  const control = u(42);
  const bar: React.CSSProperties = {
    position: "absolute",
    left: u(14),
    right: u(14),
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: u(8),
    zIndex: 2,
  };
  const round: React.CSSProperties = { width: control, height: control };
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
      style={{
        position: "relative",
        height: "100%",
        overflow: "hidden",
        background: clip.background,
        fontFamily: clip.fontFamily,
        color: textColor,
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

      {/* Thread: the whole screen, so messages pass under the floating bars */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          gap: u(12),
          justifyContent: embedded ? "flex-start" : "flex-end",
          padding: `${screen.top + control + u(22)}px ${u(14)}px ${screen.bottom + control + u(12)}px`,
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
                          tuckedTailScale={0.92 * K}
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
                              <div style={{ display: "block", clear: "both" }}>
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

      <ScrollEdge height={screen.top + control} color={clip.background} />

      <SystemChrome
        designWidth={designWidth}
        embedded={embedded}
        color="#000000"
      />

      {/* Header */}
      <div style={{ ...bar, top: screen.top, color: clip.accent }}>
        <Glass material={WALLPAPER_GLASS} style={round}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={u(24)} strokeWidth={2} />
        </Glass>
        <Glass
          material={WALLPAPER_GLASS}
          style={{
            height: control,
            minWidth: 0,
            flexShrink: 1,
            flexDirection: "column",
            padding: `0 ${u(26)}px`,
            color: textColor,
          }}
        >
          <div
            style={{
              fontSize: u(15.5),
              lineHeight: 1.2,
              fontWeight: 600,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
            }}
          >
            {title ?? "GAIA"}
          </div>
          <div
            style={{
              fontSize: u(11.5),
              lineHeight: 1.25,
              color: anyoneTyping ? clip.accent : statusColor,
            }}
          >
            {anyoneTyping ? "typing…" : "last seen recently"}
          </div>
        </Glass>
        <Glass material={WALLPAPER_GLASS} style={round}>
          <Img
            src={asset(headerAvatar) ?? ""}
            crossOrigin="anonymous"
            alt=""
            style={{
              width: u(37),
              height: u(37),
              borderRadius: 9999,
              objectFit: "cover",
            }}
          />
        </Glass>
      </div>

      {/* Composer */}
      <div style={{ ...bar, bottom: screen.bottom, color: clip.accent }}>
        <Glass material={WALLPAPER_GLASS} style={round}>
          <HugeiconsIcon icon={Attachment01Icon} size={u(22)} strokeWidth={2} />
        </Glass>
        <Glass
          material={WALLPAPER_GLASS}
          style={{
            height: control,
            flex: 1,
            justifyContent: "space-between",
            padding: `0 ${u(11)}px 0 ${u(16)}px`,
          }}
        >
          <span style={{ fontSize: u(17), color: statusColor }}>Message</span>
          <HugeiconsIcon icon={StickerIcon} size={u(24)} strokeWidth={1.8} />
        </Glass>
        <Glass material={WALLPAPER_GLASS} style={round}>
          <HugeiconsIcon icon={Mic01Icon} size={u(23)} strokeWidth={2} />
        </Glass>
      </div>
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
