"use client";

import type { CSSProperties, ReactNode } from "react";
import { StatusBar } from "../_imessage-thread/StatusBar";

/** Height of the status bar on a phone with a Dynamic Island, in points. */
const STATUS_BAR_H = 54;
/** What a phone keeps clear for the home indicator. */
const HOME_INDICATOR_H = 34;
/** The status bar artwork is drawn for a 402 x 62 screen. */
const STATUS_ART = { w: 402, h: 62 };

/**
 * Where a chat sits on its screen. `embedded` chats are drawn inside a phone that
 * supplies its own status bar; a narrow standalone chat draws the phone's chrome
 * itself; a wide one is a desktop-style frame with neither.
 */
export function chatScreen(designWidth: number, embedded: boolean) {
  const isPhone = embedded || designWidth < 420;
  const statusBar = embedded
    ? STATUS_BAR_H
    : (STATUS_ART.h * designWidth) / STATUS_ART.w;
  return {
    isPhone,
    top: isPhone ? statusBar : 8,
    bottom: isPhone ? HOME_INDICATOR_H : 8,
  };
}

/** The status bar and home indicator of a standalone phone-width chat, floating over it. */
export function SystemChrome({
  designWidth,
  embedded,
  color,
}: {
  designWidth: number;
  embedded: boolean;
  color: string;
}) {
  if (embedded || !chatScreen(designWidth, embedded).isPhone) return null;
  const u = (n: number) => (n * designWidth) / STATUS_ART.w;
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, zIndex: 3 }}>
        <StatusBar
          time="9:41"
          width={designWidth}
          absolute={false}
          color={color}
        />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: u(8),
          left: "50%",
          transform: "translateX(-50%)",
          width: u(134),
          height: u(5),
          borderRadius: u(3),
          background: color,
          zIndex: 3,
        }}
      />
    </>
  );
}

/** A floating Liquid Glass control: a circle when square, a capsule when wide. */
export function Glass({
  material,
  style,
  children,
}: {
  material: CSSProperties;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        ...material,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderRadius: 9999,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** iOS 26's scroll edge: messages fade into the chat as they pass under the status bar and header. */
export function ScrollEdge({
  height,
  color,
}: {
  height: number;
  color: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height,
        zIndex: 1,
        background: `linear-gradient(180deg, ${color} 40%, transparent 100%)`,
      }}
    />
  );
}
