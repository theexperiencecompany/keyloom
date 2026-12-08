import { continueRender, delayRender, staticFile } from "remotion";
import { loadSFPro } from "../_imessage-thread/fonts";

/** The site's display sans (Aeonik Extended), matching docs/images/og-image.webp. */
export const OG_SANS =
  '"Aeonik Extended", "SF Pro Display", -apple-system, system-ui, sans-serif';
export const OG_TEXT =
  '"SF Pro Text", "SF Pro Display", -apple-system, system-ui, sans-serif';

const FACES: { file: string; weight: string }[] = [
  { file: "AeonikExtendedProTRIAL-SemiBold.woff2", weight: "600" },
  { file: "AeonikExtendedPro-Bold.woff2", weight: "700" },
];

let loaded: Promise<void> | null = null;

/**
 * Aeonik Extended (headline) + SF Pro (chat). Both block the render through
 * delayRender so no frame is ever baked with a fallback face.
 */
export function loadOgFonts(): Promise<void> {
  if (loaded) return loaded;
  if (typeof document === "undefined") return Promise.resolve();
  const handle = delayRender("og-video-fonts");

  const aeonik = FACES.map(({ file, weight }) => {
    const face = new FontFace(
      "Aeonik Extended",
      `url(${staticFile(`og-video/fonts/${file}`)}) format("woff2")`,
      { weight, style: "normal", display: "block" },
    );
    return face.load().then((f) => document.fonts.add(f));
  });

  loaded = Promise.all([loadSFPro(), ...aeonik])
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("OG fonts failed to load", err);
      continueRender(handle);
    });
  return loaded;
}
