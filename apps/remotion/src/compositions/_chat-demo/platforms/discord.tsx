"use client";

import {
  ArrowLeft02Icon,
  ArrowRight01Icon,
  PlusSignIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Img } from "remotion";
import type { ClipStyleDefaults } from "../../../clip-style";
import { loadBundledFont } from "../../../fonts";
import { asset } from "../../../lib/asset";
import { BubbleEnter, TypingDots } from "../bubbles";
import { chatScreen, SystemChrome } from "../chrome";
import { DEFAULT_AVATAR } from "../defaults";
import {
  DiscordGiftIcon,
  GearFilledIcon,
  MicFilledIcon,
  SmileFilledIcon,
} from "../icons";
import { groupByAuthor } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * Discord (iOS) — measured on a 402pt screen, scaled by `designWidth / 402`.
 * A direct message: flat dark surfaces and soft cards, no glass.
 * ========================================================================= */

/** The screen the measurements were taken on. */
const REFERENCE_W = 402;
const HEADER = 55;
const COMPOSER = 58;
const MUTED = "#96979E";
const ICON = "#ABACB2";
const CARD = "#242429";
const CARD_EDGE = "#2C2C31";
const LINE = "#29292D";
const ONLINE = "#3DA55D";

export function DiscordDemo({
  messages,
  title,
  headerAvatar,
  clip,
  designWidth = REFERENCE_W,
  embedded = false,
}: {
  messages: ChatMessageItem[];
  title?: string;
  headerAvatar?: string;
  clip: ClipStyleDefaults;
  designWidth?: number;
  embedded?: boolean;
}) {
  loadBundledFont("Figtree");
  const screen = chatScreen(designWidth, embedded);
  const K = screen.isPhone ? designWidth / REFERENCE_W : 1;
  const u = (n: number) => n * K;
  const name = title ?? "gaia";
  const headerH = screen.top + u(HEADER);
  const composerBottom = screen.isPhone ? screen.bottom : u(8);
  const anyoneTyping = messages.some((m) => m.typing);

  return (
    <div
      style={{
        position: "relative",
        height: "100%",
        overflow: "hidden",
        background: clip.background,
        color: clip.color,
        fontFamily: clip.fontFamily,
      }}
    >
      {/* Thread */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          gap: u(18),
          justifyContent: embedded ? "flex-start" : "flex-end",
          padding: `${headerH + u(12)}px ${u(16)}px ${composerBottom + u(COMPOSER + 10)}px`,
        }}
      >
        {groupByAuthor(messages).map((group, gi) => (
          <div key={gi} style={{ flexShrink: 0 }}>
            {group.items[0]?.divider && (
              <Divider label={group.items[0].divider} scale={K} />
            )}
            <div style={{ display: "flex", gap: u(12) }}>
              <Img
                src={asset(group.author.avatar) ?? asset(DEFAULT_AVATAR) ?? ""}
                crossOrigin="anonymous"
                alt=""
                style={{
                  width: u(40),
                  height: u(40),
                  borderRadius: 9999,
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: u(5),
                    height: u(21),
                  }}
                >
                  <span
                    style={{ fontSize: u(16), fontWeight: 600, color: "#FFF" }}
                  >
                    {group.author.name}
                  </span>
                  {group.items[0]?.bot && (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: u(1),
                        height: u(16),
                        padding: `0 ${u(4)}px 0 ${u(2)}px`,
                        borderRadius: u(4),
                        background: clip.accent,
                        color: "#FFFFFF",
                        fontSize: u(12),
                        fontWeight: 700,
                      }}
                    >
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={u(12)}
                        strokeWidth={3.5}
                      />
                      APP
                    </span>
                  )}
                  <span style={{ fontSize: u(12.5), color: MUTED }}>
                    {group.items[0]?.time}
                  </span>
                </div>
                {group.items.map((m, i) => (
                  <BubbleEnter
                    key={m.id ?? `${gi}-${i}`}
                    enterFrames={m.enterFrames}
                    from="them"
                    maxWidth="100%"
                  >
                    <div
                      style={{
                        fontSize: u(15.2),
                        lineHeight: `${u(21)}px`,
                        wordBreak: "break-word",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {m.typing ? (
                        <TypingDots color={MUTED} />
                      ) : (
                        renderDiscordText(m.text ?? "")
                      )}
                    </div>
                  </BubbleEnter>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: headerH,
          background: clip.background,
          borderBottom: `${u(1)}px solid ${LINE}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: u(16),
            right: u(21),
            bottom: 0,
            height: u(HEADER),
            display: "flex",
            alignItems: "center",
          }}
        >
          <span style={{ display: "flex", color: ICON }}>
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              size={u(26)}
              strokeWidth={2}
            />
          </span>
          <span
            style={{
              position: "relative",
              marginLeft: u(14),
              flexShrink: 0,
              width: u(32),
              height: u(32),
            }}
          >
            <Img
              src={asset(headerAvatar) ?? asset(DEFAULT_AVATAR) ?? ""}
              crossOrigin="anonymous"
              alt=""
              style={{
                width: u(32),
                height: u(32),
                borderRadius: 9999,
                objectFit: "cover",
              }}
            />
            <span
              style={{
                position: "absolute",
                right: u(-3),
                bottom: u(-3),
                width: u(16),
                height: u(16),
                boxSizing: "border-box",
                borderRadius: 9999,
                background: ONLINE,
                border: `${u(3)}px solid ${clip.background}`,
              }}
            />
          </span>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              marginLeft: u(12),
              marginTop: u(6),
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: u(2),
                height: u(21),
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  fontSize: u(18),
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {name}
              </span>
              <span style={{ display: "flex", color: MUTED }}>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={u(18)}
                  strokeWidth={2}
                />
              </span>
            </div>
            <div
              style={{
                fontSize: u(13),
                lineHeight: `${u(17)}px`,
                color: MUTED,
              }}
            >
              {anyoneTyping ? "typing…" : "Online"}
            </div>
          </div>
          <span style={{ display: "flex", color: ICON }}>
            <HugeiconsIcon icon={Search01Icon} size={u(22)} strokeWidth={2} />
          </span>
          <span style={{ display: "flex", color: ICON, marginLeft: u(24) }}>
            <GearFilledIcon size={u(21)} />
          </span>
        </div>
      </div>

      <SystemChrome
        designWidth={designWidth}
        embedded={embedded}
        color="#FFFFFF"
      />

      {/* Composer */}
      <div
        style={{
          position: "absolute",
          left: u(16),
          right: u(16),
          bottom: composerBottom,
          height: u(COMPOSER),
          borderRadius: u(19),
          background: CARD,
          border: `${u(1)}px solid ${CARD_EDGE}`,
          display: "flex",
          alignItems: "center",
          padding: `0 ${u(7)}px`,
          color: ICON,
        }}
      >
        <Slot width={u(42)}>
          <HugeiconsIcon icon={PlusSignIcon} size={u(26)} strokeWidth={1.7} />
        </Slot>
        <span
          style={{
            flex: 1,
            marginLeft: u(2),
            fontSize: u(16),
            color: MUTED,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          Message @{name}
        </span>
        <Slot width={u(42)}>
          <DiscordGiftIcon size={u(20)} />
        </Slot>
        <Slot width={u(42)}>
          <SmileFilledIcon size={u(19)} />
        </Slot>
        <Slot width={u(42)}>
          <MicFilledIcon size={u(20)} />
        </Slot>
      </div>
    </div>
  );
}

function Slot({
  width,
  children,
}: {
  width: number;
  children: React.ReactNode;
}) {
  return (
    <span style={{ width, display: "flex", justifyContent: "center" }}>
      {children}
    </span>
  );
}

/** The day a message was sent, on a line of its own. */
function Divider({ label, scale }: { label: string; scale: number }) {
  const u = (n: number) => n * scale;
  const rule = <span style={{ flex: 1, height: u(1), background: LINE }} />;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: u(7),
        margin: `0 ${u(-3)}px ${u(16)}px`,
        fontSize: u(13),
        fontWeight: 600,
        color: MUTED,
      }}
    >
      {rule}
      {label}
      {rule}
    </div>
  );
}

function renderDiscordText(text: string) {
  const parts = text.split(/(@\w+|#\w+|`[^`]+`|:\w+:)/g);
  return parts.map((p, i) => {
    if (/^@\w+/.test(p)) {
      return (
        <span
          key={i}
          style={{
            background: "rgba(88,101,242,0.3)",
            color: "#C9CDFB",
            padding: "0 2px",
            borderRadius: 3,
            fontWeight: 600,
          }}
        >
          {p}
        </span>
      );
    }
    if (/^#\w+/.test(p)) {
      return (
        <span key={i} style={{ color: "#00A8FC", fontWeight: 600 }}>
          {p}
        </span>
      );
    }
    if (/^`[^`]+`$/.test(p)) {
      return (
        <code
          key={i}
          style={{
            background: CARD,
            borderRadius: 3,
            padding: "0 4px",
            fontFamily: '"Menlo", Consolas, monospace',
            fontSize: "0.9em",
          }}
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{p}</span>;
  });
}
