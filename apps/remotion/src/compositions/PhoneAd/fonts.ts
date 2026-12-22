import { continueRender, delayRender, staticFile } from "remotion";

/** Allo, a rounded Inter (SIL OFL, licence beside the file in public/phone-ad/). */
export const ALLO = '"Allo", -apple-system, system-ui, sans-serif';

let loaded: Promise<void> | null = null;

/** Blocks the render until Allo is ready, and fails it if Allo is missing: a fallback face would change every line break. */
export function loadAllo(): Promise<void> {
  if (loaded) return loaded;
  if (typeof document === "undefined") return Promise.resolve();
  const handle = delayRender("Loading Allo");
  const face = new FontFace(
    "Allo",
    `url(${staticFile("phone-ad/AlloVariable.woff2")}) format("woff2")`,
    { weight: "100 900", display: "block" },
  );
  loaded = face.load().then((ready) => {
    document.fonts.add(ready);
    continueRender(handle);
  });
  return loaded;
}
