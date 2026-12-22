import { Img, staticFile, useVideoConfig } from "remotion";

export type PhoneAdCta =
  /** One button-shaped line, e.g. "Try it at heygaia.io". */
  | { kind: "web"; label: string }
  /** The two official store badges over the site's address. Only for an app people can download. */
  | { kind: "stores"; url: string };

// Fractions of the frame's width.
const BADGE_HEIGHT = 0.075;
const PILL_SIZE = 0.042;
const URL_SIZE = 0.034;

/** What the viewer does next, under the phone. */
export function CallToAction({
  cta,
  color,
}: {
  cta: PhoneAdCta;
  color: string;
}) {
  const { width } = useVideoConfig();
  if (cta.kind === "web")
    return (
      <div
        style={{
          padding: `${width * 0.024}px ${width * 0.05}px`,
          borderRadius: width,
          background: color,
          color: "#FFFFFF",
          fontSize: width * PILL_SIZE,
          fontWeight: 650,
          letterSpacing: "-0.015em",
          lineHeight: 1.1,
        }}
      >
        {cta.label}
      </div>
    );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: width * 0.016,
      }}
    >
      <div style={{ display: "flex", gap: width * 0.018 }}>
        {["app-store.svg", "google-play.png"].map((badge) => (
          <Img
            key={badge}
            src={staticFile(`phone-ad/${badge}`)}
            style={{ height: width * BADGE_HEIGHT }}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: width * URL_SIZE,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          lineHeight: 1.1,
          color,
        }}
      >
        {cta.url}
      </div>
    </div>
  );
}
