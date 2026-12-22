import { SF_DISPLAY } from "./fonts";

/** TikTok-classic caption: bold white text with a black outline, sized in the caller's own unit. */
export function HookText({
  text,
  fontSize,
}: {
  text: string;
  fontSize: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        textAlign: "center",
        fontFamily: SF_DISPLAY,
        fontWeight: 700,
        fontSize,
        lineHeight: 1.18,
        letterSpacing: "0.005em",
        wordSpacing: "0.1em",
        whiteSpace: "pre-line",
      }}
    >
      {/* Outline on its own layer so the stroke never eats into the white fill. */}
      <span
        style={{
          color: "#000",
          WebkitTextStroke: `${fontSize * 0.14}px #000`,
        }}
      >
        {text}
      </span>
      <span style={{ position: "absolute", inset: 0, color: "#fff" }}>
        {text}
      </span>
    </div>
  );
}
