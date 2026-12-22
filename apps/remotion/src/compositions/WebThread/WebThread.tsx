"use client";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import type { ChatMessage } from "../../editors/types";
import { loadBundledFont, SANS_FONT } from "../../fonts";
import { useDesignFrame } from "../../use-design-frame";
import { EXPAND_FRAMES, progressiveText, WEB_BEAT } from "./timing";
import {
  BotBubble,
  Composer,
  LoadingRow,
  PAGE_BG,
  ToolThread,
  UserBubble,
  type WebToolRow,
} from "./webshell";

export type WebThreadProps = {
  messages: ChatMessage[];
  loadingText?: string;
  toolTitle?: string;
  toolRows?: WebToolRow[];
  /** Start with the tool thread already expanded (comparison renders). */
  startExpanded?: boolean;
  clipStyle?: ClipStyle;
};

const COLUMN_MAX = 760;
const COLUMN_PAD = "32px 24px 48px";

export const WebThread: React.FC<WebThreadProps> = ({
  messages,
  loadingText = "Checking your calendar…",
  toolTitle = "Used 3 tools",
  toolRows = [
    {
      icon: "googlecalendar.webp",
      label: "Checked calendar for conflicts",
      sub: "Googlecalendar",
    },
    { icon: "todoist.svg", label: "Listed open todos", sub: "Todoist" },
    {
      icon: "search.webp",
      label: "Searched for cheapest flights",
      sub: "Search",
    },
  ],
  startExpanded = false,
  clipStyle,
}) => {
  loadBundledFont("Inter");
  const frame = useDesignFrame();
  const { width, height } = useVideoConfig();
  // The scene is authored against a 1280-wide desktop frame. For a portrait
  // canvas we lay it out at a phone-like logical width and zoom it up, so the
  // type keeps the same ratio to the screen instead of shrinking to a speck.
  const portrait = height > width;
  const LOGICAL_PHONE_W = 488;
  const zoom = portrait ? width / LOGICAL_PHONE_W : 1;
  const user = messages.find((m) => m.side === "right");
  const bot = messages.find((m) => m.side === "left");

  const s = resolveClipStyle(clipStyle, {
    background: PAGE_BG,
    color: "#f4f4f5",
    fontFamily: SANS_FONT,
    accent: "#00bbff",
  });

  const botProgress = bot
    ? interpolate(frame, [WEB_BEAT.bot, WEB_BEAT.done], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const expanded = startExpanded || frame >= WEB_BEAT.expand;
  const expandProgress = startExpanded
    ? 1
    : interpolate(
        frame,
        [WEB_BEAT.expand, WEB_BEAT.expand + EXPAND_FRAMES],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

  return (
    <AbsoluteFill style={{ background: PAGE_BG }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          display: "flex",
          justifyContent: "center",
          fontFamily: s.fontFamily,
          color: s.color,
        }}
      >
        <div
          style={{
            zoom,
            width: portrait ? LOGICAL_PHONE_W : "100%",
            height: portrait ? height / zoom : "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: COLUMN_MAX,
              height: "100%",
              padding: COLUMN_PAD,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Content is top-anchored at the measured 118px offset inside the
              column (the app's 70vh conversation box), then grows downward. */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: portrait ? "flex-end" : "center",
                gap: 10,
                paddingBottom: portrait ? 24 : 0,
              }}
            >
              {user && frame >= WEB_BEAT.user && (
                <UserBubble
                  text={user.text}
                  enterFrames={frame - WEB_BEAT.user}
                  reaction={user.reaction}
                />
              )}

              {frame >= WEB_BEAT.loading && frame < WEB_BEAT.tools && (
                <LoadingRow
                  text={loadingText}
                  enterFrames={frame - WEB_BEAT.loading}
                />
              )}

              {frame >= WEB_BEAT.tools && (
                <ToolThread
                  title={toolTitle}
                  rows={toolRows}
                  enterFrames={frame - WEB_BEAT.tools}
                  expanded={expanded}
                  expandProgress={expandProgress}
                />
              )}

              {bot && frame >= WEB_BEAT.bot && (
                <BotBubble
                  text={progressiveText(bot.text, botProgress)}
                  enterFrames={frame - WEB_BEAT.bot}
                />
              )}
            </div>

            <div style={{ alignSelf: "center" }}>
              <Composer width={420} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
