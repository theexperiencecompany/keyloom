import type { CompositionInfo } from "../../schema";
import { OG_FPS, OG_TOTAL } from "./constants";
import type { OgVideoProps } from "./OgVideo";

export const OG_VIDEO_WIDTH = 1920;
export const OG_VIDEO_HEIGHT = 1008;

export const ogVideoInfo: CompositionInfo<OgVideoProps> = {
  id: "OgVideo",
  category: "marketing",
  title: "OG Video",
  description:
    "The 8s og:video for heygaia.io: the docs OG card pulls into focus, defocuses away, the blue washes to a milky surface, and GAIA's web bubbles rise from the bottom.",
  hideFromAgent: true,
  agentNotes:
    "1.91:1 unfurl video for Discord/Telegram. Aeonik Extended headline, GAIA web bubbles (zinc-800), bottom-anchored rising stack. Frame 0 is the docs OG still, defocused; the film resolves back to it at the end.",
  durationInFrames: Math.round(OG_TOTAL * OG_FPS),
  fps: OG_FPS,
  width: OG_VIDEO_WIDTH,
  height: OG_VIDEO_HEIGHT,
  defaultProps: {},
  themes: [{ id: "brand", label: "GAIA blue" }],
  fields: [],
};
