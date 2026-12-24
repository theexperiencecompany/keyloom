"use client";

import {
  ArrowLeft01Icon,
  Call02Icon,
  Camera01Icon,
  PlusSignIcon,
  StickerIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@workspace/ui/lib/utils";
import { Img, staticFile } from "remotion";
import type { ClipStyleDefaults } from "../../../clip-style";
import { asset } from "../../../lib/asset";
import { DARK_GLASS, WALLPAPER_GLASS } from "../../_imessage-thread/look";
import {
  BouncingDots,
  BubbleEnter,
  DoodleTiles,
  DotsToMessage,
  WhatsAppReaction,
} from "../bubbles";
import { chatScreen, Glass, ScrollEdge, SystemChrome } from "../chrome";
import { MicFilledIcon } from "../icons";
import { DocumentBubble, PhotoBubble, VoiceBubble } from "../media";
import { curvedThread } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * WhatsApp (iOS 26) — points of a 375 screen, scaled by `designWidth / 375`.
 * Liquid Glass header and one-piece composer float over the wallpaper.
 *
 *  bubble      radius 16, pad 6/9/7/10, 17pt text / 22pt line
 *  tail        tucked under the bubble's bottom corner
 *  meta        inline, baseline-locked to the last text line, #667781
 *  header      40pt glass: back circle, name pill, video + call pill
 *  composer    48pt glass pill: + · Message · sticker · camera · mic
 * ========================================================================= */

/** Backed, so dark mode's light ink stays readable over any custom wallpaper. */
const DARK_CHROME = { ...DARK_GLASS, background: "rgba(31,44,52,0.86)" };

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
  const material = dark ? DARK_CHROME : WALLPAPER_GLASS;
  const myBubble = dark ? "#005C4B" : "#D9FDD3";
  const theirBubble = dark ? "#1F2C34" : "#FFFFFF";
  const textColor = clip.color;
  const metaColor = dark ? "rgba(233,237,239,.6)" : "#667781";
  const placeholder = dark ? "rgba(233,237,239,.6)" : "rgba(11,20,26,0.6)";

  const screen = chatScreen(designWidth, embedded);
  const control = u(40);
  const composer = u(48);
  const bar: React.CSSProperties = {
    position: "absolute",
    left: u(14),
    right: u(14),
    display: "flex",
    alignItems: "center",
    gap: u(8),
    zIndex: 2,
  };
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
        src={staticFile("whatsapp-doodle.png")}
        tileW={404}
        tileH={695}
        cols={4}
        rows={2}
        opacity={dark ? 0.06 : 0.55}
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
          padding: `${screen.top + control + u(22)}px ${u(14)}px ${screen.bottom + composer + u(12)}px`,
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
                    <div
                      style={{
                        position: "relative",
                        // Room for the reaction hanging off the bubble.
                        marginBottom: m.reaction ? u(14) : 0,
                      }}
                    >
                      {m.image ? (
                        <PhotoBubble
                          src={m.image}
                          time={m.time}
                          caption={m.text}
                          forwarded={m.forwarded}
                          outgoing={isMe}
                          radius={u(16)}
                          scale={K}
                          dark={dark}
                        />
                      ) : m.voice ? (
                        <VoiceBubble
                          seconds={m.voice}
                          time={m.time}
                          outgoing={isMe}
                          radius={u(16)}
                          scale={K}
                          platform="whatsapp"
                        />
                      ) : m.document ? (
                        <DocumentBubble
                          name={m.document.name}
                          size={m.document.size}
                          time={m.time}
                          outgoing={isMe}
                          radius={u(16)}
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
                          tuckedTailScale={0.8 * K}
                          radius={u(16)}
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

      <ScrollEdge height={screen.top + control} color={clip.background} />

      <SystemChrome
        designWidth={designWidth}
        embedded={embedded}
        color={dark ? "#FFFFFF" : "#000000"}
      />

      {/* Header */}
      <div style={{ ...bar, top: screen.top }}>
        <Glass material={material} style={{ width: control, height: control }}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={u(24)} strokeWidth={2} />
        </Glass>
        <Glass
          material={material}
          style={{
            height: control,
            minWidth: 0,
            flexShrink: 1,
            gap: u(8),
            padding: `0 ${u(16)}px 0 ${u(4)}px`,
          }}
        >
          <Img
            src={asset(headerAvatar) ?? ""}
            crossOrigin="anonymous"
            alt=""
            style={{
              width: u(32),
              height: u(32),
              borderRadius: 9999,
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: u(16),
                lineHeight: 1.2,
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {title ?? "GAIA"}
            </div>
            {anyoneTyping && (
              <div
                style={{ fontSize: u(11.5), lineHeight: 1.2, color: metaColor }}
              >
                typing…
              </div>
            )}
          </div>
        </Glass>
        <Glass
          material={material}
          style={{
            height: control,
            marginLeft: "auto",
            gap: u(20),
            padding: `0 ${u(14)}px`,
          }}
        >
          <HugeiconsIcon icon={Video01Icon} size={u(24)} strokeWidth={1.8} />
          <HugeiconsIcon icon={Call02Icon} size={u(21)} strokeWidth={1.8} />
        </Glass>
      </div>

      {/* Composer */}
      <Glass
        material={material}
        style={{
          ...bar,
          bottom: screen.bottom,
          height: composer,
          gap: u(16),
          padding: `0 ${u(6)}px 0 ${u(14)}px`,
        }}
      >
        <HugeiconsIcon icon={PlusSignIcon} size={u(24)} strokeWidth={2} />
        <span style={{ flex: 1, fontSize: u(17), color: placeholder }}>
          Message
        </span>
        <HugeiconsIcon icon={StickerIcon} size={u(23)} strokeWidth={1.8} />
        <HugeiconsIcon icon={Camera01Icon} size={u(24)} strokeWidth={1.8} />
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: u(36),
            height: u(36),
            borderRadius: 9999,
            background: clip.accent,
            color: "#FFFFFF",
          }}
        >
          <MicFilledIcon size={u(19)} />
        </span>
      </Glass>
    </div>
  );
}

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
