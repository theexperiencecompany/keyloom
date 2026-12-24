"use client";

import {
  ArrowLeft01Icon,
  AtIcon,
  Chatting01Icon,
  Clock01Icon,
  Home05Icon,
  Notification01Icon,
  PlusSignIcon,
  Search01Icon,
  SmileIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { CSSProperties } from "react";
import { Img } from "remotion";
import type { ClipStyleDefaults } from "../../../clip-style";
import { loadBundledFont } from "../../../fonts";
import { asset } from "../../../lib/asset";
import { DARK_GLASS, glass } from "../../_imessage-thread/look";
import { BubbleEnter, TypingDots } from "../bubbles";
import { chatScreen, Glass, ScrollEdge, SystemChrome } from "../chrome";
import { DEFAULT_AVATAR } from "../defaults";
import { SendFilledIcon } from "../icons";
import { groupByAuthor } from "../threads";
import type { ChatMessageItem } from "../types";

/* =========================================================================
 * Slack (iOS 26) — measured on a 402pt screen, scaled by `designWidth / 402`.
 * A direct message: Liquid Glass header, composer card and tab bar, with
 * left-aligned rows under a square-ish photo.
 * ========================================================================= */

const PALETTE = {
  dark: {
    material: DARK_GLASS,
    system: "#FFFFFF",
    muted: "#9A9B9F",
    subtitle: "#D4D5D7",
    tool: "#B9BABD",
    faint: "#5A5D62",
    plus: "rgba(255,255,255,0.06)",
    selected: "#1D2127",
    tagFill: "#071A29",
    tagText: "#53A2CA",
    link: "#1D9BD1",
  },
  light: {
    material: glass(),
    system: "#000000",
    muted: "#616061",
    subtitle: "#454447",
    tool: "#454447",
    faint: "#BBBBBD",
    plus: "rgba(0,0,0,0.05)",
    selected: "rgba(0,0,0,0.07)",
    tagFill: "#E8F2F9",
    tagText: "#1264A3",
    link: "#1264A3",
  },
};

type Palette = (typeof PALETTE)["dark"];

/** The screen the measurements were taken on. */
const REFERENCE_W = 402;
const HEADER = 44;
const COMPOSER = 105;
const TAB_BAR = 62;
const TAB_BAR_INSET = 21;
const TABS: { label: string; icon: IconSvgElement }[] = [
  { label: "Home", icon: Home05Icon },
  { label: "DMs", icon: Chatting01Icon },
  { label: "Activity", icon: Notification01Icon },
  { label: "Search", icon: Search01Icon },
];
const SELECTED_TAB = "Search";
/** The text cursor. A wide frame has no tab bar, so there it takes the accent. */
const CARET = "#4A6FEA";

export function SlackDemo({
  messages,
  title,
  headerAvatar,
  theme,
  clip,
  designWidth = REFERENCE_W,
  embedded = false,
}: {
  messages: ChatMessageItem[];
  title?: string;
  headerAvatar?: string;
  theme: "light" | "dark";
  clip: ClipStyleDefaults;
  designWidth?: number;
  embedded?: boolean;
}) {
  loadBundledFont("Lato");
  const screen = chatScreen(designWidth, embedded);
  const K = screen.isPhone ? designWidth / REFERENCE_W : 1;
  const u = (n: number) => n * K;
  const palette = PALETTE[theme];
  const composerBottom = screen.isPhone ? u(TAB_BAR_INSET + TAB_BAR + 8) : u(8);
  const round: CSSProperties = { width: u(HEADER), height: u(HEADER) };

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
          gap: u(16),
          justifyContent: embedded ? "flex-start" : "flex-end",
          padding: `${screen.top + u(HEADER + 16)}px ${u(16)}px ${composerBottom + u(COMPOSER + 12)}px`,
        }}
      >
        {groupByAuthor(messages).map((group, gi) => (
          <div
            key={gi}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: u(8),
              flexShrink: 0,
            }}
          >
            <Img
              src={asset(group.author.avatar) ?? asset(DEFAULT_AVATAR) ?? ""}
              crossOrigin="anonymous"
              alt=""
              style={{
                width: u(36),
                height: u(36),
                borderRadius: u(8),
                objectFit: "cover",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: u(6),
                  height: u(20),
                }}
              >
                <span style={{ fontSize: u(17), fontWeight: 900 }}>
                  {group.author.name}
                </span>
                {group.items[0]?.bot && (
                  <span
                    style={{
                      height: u(19),
                      padding: `0 ${u(4)}px`,
                      borderRadius: u(4),
                      background: palette.tagFill,
                      color: palette.tagText,
                      fontSize: u(12),
                      lineHeight: `${u(19)}px`,
                      fontWeight: 700,
                    }}
                  >
                    AGENT
                  </span>
                )}
                <span style={{ fontSize: u(12), color: palette.muted }}>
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
                      marginTop: u(2),
                      fontSize: u(17),
                      lineHeight: `${u(22)}px`,
                      wordBreak: "break-word",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {m.typing ? (
                      <TypingDots color={palette.muted} />
                    ) : (
                      renderSlackText(m.text ?? "", palette)
                    )}
                  </div>
                </BubbleEnter>
              ))}
            </div>
          </div>
        ))}
      </div>

      <ScrollEdge height={screen.top + u(HEADER)} color={clip.background} />

      <SystemChrome
        designWidth={designWidth}
        embedded={embedded}
        color={palette.system}
      />

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: screen.top,
          zIndex: 2,
          left: u(16),
          right: u(16),
          display: "flex",
          gap: u(12),
        }}
      >
        <Glass material={palette.material} style={round}>
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            size={u(32)}
            strokeWidth={2.2}
          />
        </Glass>
        <Glass
          material={palette.material}
          style={{
            flex: 1,
            minWidth: 0,
            height: u(HEADER),
            justifyContent: "flex-start",
            gap: u(8),
            padding: `0 ${u(4)}px`,
          }}
        >
          <Img
            src={asset(headerAvatar) ?? asset(DEFAULT_AVATAR) ?? ""}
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
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: u(15),
                lineHeight: `${u(18)}px`,
                fontWeight: 700,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {title ?? "GAIA"}
            </div>
            <div
              style={{
                fontSize: u(14),
                lineHeight: `${u(17)}px`,
                color: palette.subtitle,
              }}
            >
              Chat
            </div>
          </div>
        </Glass>
        <Glass material={palette.material} style={round}>
          <HugeiconsIcon icon={Clock01Icon} size={u(19)} strokeWidth={2.2} />
        </Glass>
      </div>

      {/* Composer card */}
      <div
        style={{
          ...palette.material,
          position: "absolute",
          left: u(8),
          right: u(8),
          bottom: composerBottom,
          height: u(COMPOSER),
          borderRadius: u(24),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: u(12),
            top: u(22),
            display: "flex",
            alignItems: "center",
            gap: u(1),
            fontSize: u(17),
            lineHeight: `${u(23)}px`,
            color: palette.muted,
          }}
        >
          <span
            style={{
              width: u(2),
              height: u(23),
              background: screen.isPhone ? CARET : clip.accent,
            }}
          />
          Add a reply
        </div>
        <div
          style={{
            position: "absolute",
            left: u(5.5),
            right: u(8),
            bottom: u(8),
            height: u(36),
            display: "flex",
            alignItems: "center",
            color: palette.tool,
          }}
        >
          <Tool width={u(41)}>
            <span
              style={{
                width: u(36),
                height: u(36),
                borderRadius: 9999,
                background: palette.plus,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <HugeiconsIcon
                icon={PlusSignIcon}
                size={u(21)}
                strokeWidth={1.7}
              />
            </span>
          </Tool>
          <Tool width={u(41)}>
            <span style={{ fontSize: u(20) }}>Aa</span>
          </Tool>
          <Tool width={u(41)}>
            <HugeiconsIcon icon={SmileIcon} size={u(21)} strokeWidth={1.7} />
          </Tool>
          <Tool width={u(41)}>
            <HugeiconsIcon icon={AtIcon} size={u(21)} strokeWidth={1.7} />
          </Tool>
          <Tool width={u(41)}>
            <svg
              width={u(17)}
              height={u(17)}
              viewBox="0 0 17 17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden
            >
              <rect x="0.8" y="0.8" width="15.4" height="15.4" rx="3.2" />
              <path d="M10.5 4.8 6.5 12.2" />
            </svg>
          </Tool>
          <span
            style={{
              marginLeft: "auto",
              marginRight: u(9),
              display: "flex",
              color: palette.faint,
            }}
          >
            <SendFilledIcon size={u(19)} />
          </span>
        </div>
      </div>

      {screen.isPhone && (
        <TabBar palette={palette} accent={clip.accent} scale={K} />
      )}
    </div>
  );
}

function Tool({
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

function TabBar({
  palette,
  accent,
  scale,
}: {
  palette: Palette;
  accent: string;
  scale: number;
}) {
  const u = (n: number) => n * scale;
  return (
    <div
      style={{
        ...palette.material,
        position: "absolute",
        left: u(21),
        right: u(21),
        bottom: u(TAB_BAR_INSET),
        height: u(TAB_BAR),
        borderRadius: 9999,
        display: "flex",
        padding: `0 ${u(9)}px`,
      }}
    >
      {TABS.map(({ label, icon }) => {
        const selected = label === SELECTED_TAB;
        return (
          <div
            key={label}
            style={{
              position: "relative",
              flex: 1,
              color: selected ? accent : palette.system,
            }}
          >
            {selected && (
              <span
                style={{
                  position: "absolute",
                  top: u(4),
                  bottom: u(4),
                  left: "50%",
                  width: u(97),
                  transform: "translateX(-50%)",
                  borderRadius: 9999,
                  background: palette.selected,
                }}
              />
            )}
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0,
                paddingTop: u(12),
              }}
            >
              <HugeiconsIcon icon={icon} size={u(25)} strokeWidth={2} />
              <span
                style={{
                  fontSize: u(12),
                  lineHeight: `${u(15)}px`,
                  fontWeight: 700,
                }}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function renderSlackText(text: string, palette: Palette) {
  const parts = text.split(/(@\w+|#\w+|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (/^[@#]\w+/.test(p)) {
      return (
        <span key={i} style={{ color: palette.link, fontWeight: 700 }}>
          {p}
        </span>
      );
    }
    if (/^`[^`]+`$/.test(p)) {
      return (
        <code
          key={i}
          style={{
            background: palette.plus,
            borderRadius: 3,
            padding: "0 4px",
            fontFamily: 'Menlo, Consolas, "Liberation Mono", monospace',
            fontSize: "0.85em",
            color: "#E01E5A",
          }}
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{p}</span>;
  });
}
