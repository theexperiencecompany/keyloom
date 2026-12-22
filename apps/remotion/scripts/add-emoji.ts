// Render Apple Color Emoji PNGs (160px) from this Mac's system font into
// public/imessage-thread/emoji/<codepoints>.png and register them in Emoji.tsx's AVAILABLE.
// Usage: bun scripts/add-emoji.ts 😭 🎉

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FONT = "/System/Library/Fonts/Apple Color Emoji.ttc";
const SIZE = 160;
const ROOT = join(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "public/imessage-thread/emoji");
const REGISTRY = join(ROOT, "src/compositions/_imessage-thread/Emoji.tsx");

const RENDER_PY = `
import sys
from PIL import Image, ImageDraw, ImageFont
font = ImageFont.truetype(sys.argv[1], ${SIZE})
char, out = sys.argv[2], sys.argv[3]
im = Image.new("RGBA", (${SIZE}, ${SIZE}), (0, 0, 0, 0))
ImageDraw.Draw(im).text((0, 0), char, font=font, embedded_color=True)
bbox = im.getbbox()
if bbox is None:
    sys.exit(f"Apple Color Emoji has no glyph for {char!r}")
im.save(out)
`;

const codepoints = (s: string) =>
  Array.from(s)
    .map((c) => c.codePointAt(0)!.toString(16))
    .join("-");

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const chars = process.argv
  .slice(2)
  .flatMap((arg) => Array.from(segmenter.segment(arg), (g) => g.segment))
  .filter((g) => g.trim() !== "");
if (chars.length === 0)
  throw new Error("Usage: bun scripts/add-emoji.ts <emoji> [emoji...]");
if (!existsSync(FONT)) throw new Error(`${FONT} not found: run this on a Mac`);

let registry = readFileSync(REGISTRY, "utf8");
for (const char of chars) {
  const cp = codepoints(char);
  const out = join(OUT_DIR, `${cp}.png`);
  const r = spawnSync("python3", ["-c", RENDER_PY, FONT, char, out], {
    encoding: "utf8",
  });
  if (r.status !== 0)
    throw new Error(`render ${char} failed: ${r.stderr.trim()}`);
  if (registry.includes(`"${cp}"`)) {
    console.log(`refreshed ${cp}.png (already registered)`);
    continue;
  }
  registry = registry.replace(/\n\]\);/, `\n  "${cp}", // ${char}\n]);`);
  console.log(`added ${cp}.png and registered ${char}`);
}
writeFileSync(REGISTRY, registry);
