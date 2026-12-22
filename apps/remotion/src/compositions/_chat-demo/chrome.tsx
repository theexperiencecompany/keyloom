"use client";

import { StatusBar } from "../_imessage-thread/StatusBar";

/**
 * Compact iOS status bar + home indicator for the WhatsApp/Telegram scenes.
 *
 * iMessageThread draws Apple's exact 402pt status-bar SVG; these two scenes
 * lay out at 375pt and stack a 44pt status bar above a 44pt nav bar, so they
 * need the same chrome at that scale. Glyphs are simplified paths at the same
 * optical weight — at 17pt they read identically, and they scale with the
 * scene's `designWidth` unit.
 */

/** Height of the status bar on a phone with a Dynamic Island, in points. */
export const STATUS_BAR_H = 54;

export function ChatStatusBar({
  time = "9:41",
  width = 375,
  background = "transparent",
}: {
  time?: string;
  width?: number;
  background?: string;
}) {
  return (
    <div style={{ background, flexShrink: 0, display: "flex" }}>
      <StatusBar time={time} width={width} absolute={false} />
    </div>
  );
}

/** iOS home indicator: 134×5 black pill, 8pt above the bottom edge. */
export function HomeIndicator({
  scale = 1,
  color = "#000",
  background = "transparent",
}: {
  scale?: number;
  color?: string;
  background?: string;
}) {
  const u = (n: number) => n * scale;
  return (
    <div
      style={{
        height: u(34),
        flexShrink: 0,
        background,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        paddingBottom: u(8),
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: u(134),
          height: u(5),
          borderRadius: u(3),
          background: color,
        }}
      />
    </div>
  );
}
