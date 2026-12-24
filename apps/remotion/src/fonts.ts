import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";

/**
 * Lambda's headless Chromium ships with no system fonts — there is no
 * `-apple-system`, no `BlinkMacSystemFont`, no "SF Pro Display", no "Segoe UI".
 * Reference any of those and the text silently falls back to a generic serif,
 * producing the wrong glyphs and frame-to-frame jitter (parallel render tabs
 * disagree on the fallback).
 *
 * So every composition uses these embedded fonts instead. They are bundled in
 * `public/fonts` (latin subset) and registered as @font-face rules by
 * `loadBundledFont`, which blocks frame capture until each face is ready. Nothing is fetched from fonts.gstatic.com, so a render
 * needs no network.
 */
const FACES = {
  Inter: {
    family: "Inter",
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  },
  JetBrainsMono: {
    family: "JetBrains Mono",
    weights: [100, 200, 300, 400, 500, 600, 700, 800],
  },
  Arimo: { family: "Arimo", weights: [400, 500, 600, 700] },
  Lato: { family: "Lato", weights: [400, 700, 900] },
  Figtree: { family: "Figtree", weights: [400, 600, 700] },
} as const;

const STYLES = ["normal", "italic"] as const;

/*
 * Plain `@font-face` rules, not `@remotion/fonts`' `loadFont`: that one builds a
 * bad `/public/...` URL in a full render (see _chat-demo/sf-pro.ts). Registered
 * lazily by the composition that needs a family, so a render of any other
 * composition neither loads nor waits on these fonts.
 */
type FaceFile = keyof typeof FACES;

const registered = new Set<FaceFile>();

function facesOf(file: FaceFile) {
  const { family, weights } = FACES[file];
  return STYLES.flatMap((style) =>
    weights.map((weight) => ({
      family,
      style,
      weight,
      url: staticFile(`fonts/${file}-${style}-${weight}.woff2`),
    })),
  );
}

function registerFaces(file: FaceFile): void {
  registered.add(file);
  const el = document.createElement("style");
  el.textContent = facesOf(file)
    .map(
      (f) =>
        `@font-face{font-family:"${f.family}";font-style:${f.style};font-weight:${f.weight};font-display:block;src:url("${f.url}") format("woff2");}`,
    )
    .join("\n");
  document.head.appendChild(el);
}

/**
 * Register a bundled family once and block frame capture until every face is decoded. Safe to call during render.
 * No React hooks here: a Next.js server route imports the compositions, and this file with them.
 */
export function loadBundledFont(file: FaceFile): void {
  if (typeof document === "undefined" || registered.has(file)) return;
  const handle = delayRender(`load-bundled-font-${file}`);
  registerFaces(file);
  Promise.all(
    facesOf(file).map((f) =>
      document.fonts.load(`${f.style} ${f.weight} 16px "${f.family}"`),
    ),
  ).then(
    () => continueRender(handle),
    (err: Error) => cancelRender(err),
  );
}

/** Inter — the Lambda-safe replacement for the Apple/system sans stack. */
export const SANS_FONT = `${FACES.Inter.family}, sans-serif`;

/** JetBrains Mono — the Lambda-safe replacement for `SF Mono` / `ui-monospace`. */
export const MONO_FONT = `${FACES.JetBrainsMono.family}, monospace`;

/**
 * Spotify's design guidelines recommend the platform default sans-serif, then
 * Helvetica Neue → Helvetica → Arial (Spotify Circular is proprietary and not
 * licensed for third parties). Arimo is metrically compatible with
 * Helvetica/Arial, so it reproduces that exact look — and unlike the real
 * Helvetica stack it actually renders in the headless (Lambda) export, which
 * ships no system fonts.
 */
export const SPOTIFY_FONT = `${FACES.Arimo.family}, "Helvetica Neue", Helvetica, Arial, sans-serif`;

/** Slack's own typeface. */
export const SLACK_FONT = `${FACES.Lato.family}, sans-serif`;

/** The closest open face to Discord's proprietary "gg sans". */
export const DISCORD_FONT = `${FACES.Figtree.family}, sans-serif`;
