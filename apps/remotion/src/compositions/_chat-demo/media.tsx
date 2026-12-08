"use client";

import { Img } from "remotion";
import { asset } from "../../lib/asset";

/**
 * Media bubbles for the WhatsApp/Telegram scenes.
 *
 * WhatsApp photo: 8pt radius, full-bleed image, timestamp on a bottom scrim,
 * optional caption bar underneath. Voice: play disc + waveform + duration.
 * Telegram: 18pt radius for photos, timestamp in a dark floating chip; voice
 * uses the accent play disc and a thin waveform.
 */

type Common = {
  scale: number;
  dark?: boolean;
};

export function PhotoBubble({
  src,
  time,
  caption,
  outgoing,
  radius,
  scale,
  forwarded,
}: Common & {
  src: string;
  time?: string;
  caption?: string;
  outgoing: boolean;
  radius: number;
  forwarded?: boolean;
}) {
  const u = (n: number) => n * scale;
  return (
    <div
      style={{
        width: u(240),
        borderRadius: radius,
        overflow: "hidden",
        background: outgoing ? "#D9FDD3" : "#FFFFFF",
        position: "relative",
      }}
    >
      <div style={{ position: "relative", lineHeight: 0 }}>
        <Img
          src={asset(src) ?? src}
          style={{
            width: "100%",
            height: u(180),
            objectFit: "cover",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,.34) 100%)",
          }}
        />
        {time && (
          <span
            style={{
              position: "absolute",
              right: u(8),
              bottom: u(6),
              fontSize: u(11),
              color: "rgba(255,255,255,.95)",
              textShadow: "0 1px 2px rgba(0,0,0,.35)",
            }}
          >
            {time}
          </span>
        )}
      </div>
      {(caption || forwarded) && (
        <div style={{ padding: `${u(5)}px ${u(9)}px ${u(6)}px` }}>
          {forwarded && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: u(4),
                fontSize: u(12),
                fontStyle: "italic",
                color: "#667781",
                marginBottom: u(2),
              }}
            >
              <svg width={u(12)} height={u(12)} viewBox="0 0 24 24" fill="none">
                <path
                  d="M14 6l6 6-6 6M20 12H9a4 4 0 0 0-4 4v2"
                  stroke="#667781"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Forwarded
            </span>
          )}
          {caption && (
            <div
              style={{
                fontSize: u(17),
                lineHeight: `${u(22)}px`,
                color: "#111B21",
              }}
            >
              {caption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function VoiceBubble({
  seconds,
  time,
  outgoing,
  radius,
  scale,
  platform = "whatsapp",
}: Common & {
  seconds: number;
  time?: string;
  outgoing: boolean;
  radius: number;
  platform?: "whatsapp" | "telegram";
}) {
  const u = (n: number) => n * scale;
  const accent = platform === "whatsapp" ? "#25D366" : "#007AFF";
  const bubble = outgoing ? "#D9FDD3" : "#FFFFFF";
  const ink = "#667781";
  const bars = [
    6, 12, 9, 16, 22, 14, 26, 18, 10, 20, 28, 16, 11, 19, 24, 13, 7, 15, 21, 12,
    17, 9,
  ];
  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div
      style={{
        width: u(250),
        borderRadius: radius,
        background: bubble,
        padding: `${u(6)}px ${u(9)}px ${u(7)}px ${u(8)}px`,
        display: "flex",
        alignItems: "center",
        gap: u(9),
      }}
    >
      <div
        style={{
          width: u(38),
          height: u(38),
          borderRadius: 9999,
          background: accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width={u(14)} height={u(16)} viewBox="0 0 14 16" fill="none">
          <path d="M1 1.2 13 8 1 14.8V1.2Z" fill="#fff" />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: u(2),
            height: u(30),
          }}
        >
          <span
            style={{
              width: u(3),
              height: u(3),
              borderRadius: 9999,
              background: accent,
              marginRight: u(4),
            }}
          />
          {bars.map((h, i) => (
            <span
              key={i}
              style={{
                width: u(2.2),
                height: u(h * 0.62),
                borderRadius: u(2),
                background: i < 5 ? accent : "#B7C4CC",
              }}
            />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: u(11),
            color: ink,
            marginTop: u(2),
          }}
        >
          <span>{mmss}</span>
          {time && <span>{time}</span>}
        </div>
      </div>
    </div>
  );
}

export function DocumentBubble({
  name,
  size,
  time,
  outgoing,
  radius,
  scale,
}: Common & {
  name: string;
  size: string;
  time?: string;
  outgoing: boolean;
  radius: number;
}) {
  const u = (n: number) => n * scale;
  return (
    <div
      style={{
        width: u(230),
        borderRadius: radius,
        background: outgoing ? "#D9FDD3" : "#FFFFFF",
        padding: u(9),
        display: "flex",
        gap: u(9),
      }}
    >
      <div
        style={{
          width: u(42),
          height: u(42),
          borderRadius: u(8),
          background: "#E7F5EC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: u(10),
          fontWeight: 700,
          color: "#3DAA56",
          flexShrink: 0,
        }}
      >
        IMG
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: u(15),
            color: "#111B21",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: u(12), color: "#667781", marginTop: u(2) }}>
          {size}
        </div>
        {time && (
          <div
            style={{
              fontSize: u(11),
              color: "#667781",
              marginTop: u(3),
              textAlign: "right",
            }}
          >
            {time}
          </div>
        )}
      </div>
    </div>
  );
}
