import type { CompositionInfo } from "../../schema";
import { buildThread } from "../_imessage-thread/build";
import type { PhoneAdProps } from "./PhoneAd";

const FPS = 60;

export const phoneAdInfo: CompositionInfo<PhoneAdProps> = {
  id: "PhoneAd",
  category: "marketing",
  title: "Phone Ad",
  description:
    "A still ad: one big rounded caption on white, over an iPhone with a short finished iMessage chat, app icons in orbit and a call to action.",
  hideFromAgent: true,
  durationInFrames: 60,
  fps: FPS,
  width: 1080,
  height: 1350,
  defaultProps: {
    caption: "An assistant\nfor *$1 a day.*",
    apps: ["imessage"],
    icons: [
      "gmail.webp",
      "googlecalendar.webp",
      "notion.webp",
      "slack.webp",
      "whatsapp.webp",
      "googledrive.webp",
      "github.webp",
      "todoist.webp",
    ],
    cta: { kind: "web", label: "Try it at heygaia.io" },
    contactName: "GAIA",
    contactAvatar: "avatars/gaia-avatar.webp",
    beats: [
      {
        id: "g1",
        time: "9:41 AM",
        from: "gaia",
        text: "your 3pm clashes with pickup",
      },
      { id: "u1", from: "user", text: "move it" },
      { id: "g2", from: "gaia", text: "done, sam's good with 4:30" },
    ],
  },
  fields: [
    { kind: "text", key: "caption", label: "Caption" },
    { kind: "text", key: "contactName", label: "Contact name" },
  ],
  // Remotion clamps a frozen frame to the composition, so it must reach the end of the chat.
  calculateMetadata: ({ props }) => ({
    durationInFrames: Math.ceil(buildThread(props.beats).end * FPS) + 1,
  }),
};
