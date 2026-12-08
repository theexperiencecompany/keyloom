import type React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * The docs OG background: near-black at the top, a deep blue horizon at 60%,
 * and a cyan bloom at the bottom centre. Sampled down the still's edges and
 * centre line, so the frame the video opens on is the still.
 */

const NOISE = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#n)" opacity="0.55"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

export function Stage({
  children,
  /** 1 = the still dimmed down, the ground the messages sit on. */
  dim = 0,
}: {
  children?: React.ReactNode;
  dim?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drift = Math.sin(t * 0.38) * 34;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #000000 0%, #00030a 15%, #000a18 30%, #00132f 45%, #002357 60%, #023e90 75%, #0861c4 90%, #0f7ade 100%)",
        }}
      />

      {/* The cyan bloom that lights the bottom third of the still. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(74% 96% at 50% 118%, rgba(214,247,255,0.9) 0%, rgba(150,228,255,0.7) 16%, rgba(70,190,250,0.42) 34%, rgba(20,120,220,0.18) 56%, rgba(0,40,120,0.04) 76%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Two very slow aurora lobes: motion inside the still's own colours. */}
      <div
        style={{
          position: "absolute",
          left: 1080 + drift,
          top: 160,
          width: 1100,
          height: 900,
          borderRadius: "50%",
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(40,140,240,0.16) 0%, rgba(10,60,150,0) 72%)",
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -260 - drift,
          top: 320,
          width: 900,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(30,180,255,0.12) 0%, rgba(10,60,150,0) 74%)",
          filter: "blur(70px)",
        }}
      />

      {/* The bubbles land on the same still, just dimmed — the brand's own
          blue, turned down so the messages sit on top of it. */}
      <AbsoluteFill
        style={{
          opacity: dim,
          background:
            "radial-gradient(90% 70% at 50% 106%, rgba(2,6,16,0.88) 0%, rgba(2,6,16,0.6) 42%, rgba(2,6,16,0) 100%), linear-gradient(180deg, rgba(2,6,16,0.72) 0%, rgba(2,6,16,0.64) 45%, rgba(2,6,18,0.6) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          backgroundImage: NOISE,
          backgroundSize: "220px 220px",
          opacity: 0.028,
          mixBlendMode: "overlay",
        }}
      />

      {children}
    </AbsoluteFill>
  );
}
