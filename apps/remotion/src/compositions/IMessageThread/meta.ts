import type { CompositionInfo } from "../../schema";
import { buildThread } from "../_imessage-thread/build";
import { assertRenderable } from "../_imessage-thread/guardrails";
import {
  outroSeconds,
  resolveOutro,
  videoHookSeconds,
} from "../_imessage-thread/segments";
import { textSoftBlurInFrames } from "../TextSoftBlurIn/TextSoftBlurIn";
import type { IMessageThreadProps } from "./IMessageThread";

export const IMESSAGE_THREAD_FPS = 60;
export const IMESSAGE_THREAD_WIDTH = 1080;
export const IMESSAGE_THREAD_HEIGHT = 1920;

export const iMessageThreadDefaultProps: IMessageThreadProps = {
  contactName: "GAIA",
  contactAvatar: "avatars/gaia-avatar.webp",
  layout: "fullscreen",
  sounds: true,
  outro: { url: "heygaia.io" },
  beats: [
    {
      id: "u1",
      time: "10:02 AM",
      from: "user",
      text: "cancel my Planet Gym membership, they only do it by phone",
    },
    { id: "r1", react: "u1", by: "gaia", emoji: "👀" },
    { id: "g1", from: "gaia", text: "On it. I'm calling them now." },
    {
      id: "c1",
      call: {
        with: "Planet Gym",
        steps: [
          { status: "ringing", seconds: 2 },
          { status: "hold", seconds: 3, timerFrom: 312 },
          { status: "connected", seconds: 2.5, timerFrom: 2508 },
          { status: "ended", timerFrom: 2894 },
        ],
      },
    },
    {
      id: "g5",
      from: "gaia",
      text: "Done. Membership cancelled, and the confirmation is in your email.",
    },
    { id: "u2", from: "user", text: "wait you waited on hold for me??" },
    {
      id: "g6",
      from: "gaia",
      text: "For an hour and twelve minutes. Go enjoy your morning.",
    },
  ],
};

const totalSeconds = (
  props: IMessageThreadProps,
  built = buildThread(props.beats, props.endHold),
) =>
  (props.title
    ? textSoftBlurInFrames(props.title.headline) / IMESSAGE_THREAD_FPS
    : 0) +
  videoHookSeconds(props.hook) +
  built.end +
  outroSeconds(resolveOutro(props.outro));

export const iMessageThreadInfo: CompositionInfo<IMessageThreadProps> = {
  id: "IMessageThread",
  category: "social",
  title: "iMessage Thread",
  description:
    "A scripted iMessage conversation on a real-proportioned iPhone: typing dots, tapback reactions, photo stacks, tappable link cards, read receipts and a status-bar clock that follows the story.",
  durationInFrames: Math.ceil(
    totalSeconds(iMessageThreadDefaultProps) * IMESSAGE_THREAD_FPS,
  ),
  fps: IMESSAGE_THREAD_FPS,
  width: IMESSAGE_THREAD_WIDTH,
  height: IMESSAGE_THREAD_HEIGHT,
  defaultProps: iMessageThreadDefaultProps,
  themes: [
    { id: "ios26", label: "iOS 26" },
    { id: "ios18", label: "iOS 18" },
  ],
  fields: [
    { kind: "text", key: "contactName", label: "Contact name" },
    {
      kind: "select",
      key: "layout",
      label: "Layout",
      options: [
        { value: "phone", label: "Phone mockup" },
        { value: "fullscreen", label: "Full screen" },
      ],
    },
    { kind: "switch", key: "sounds", label: "iMessage sounds" },
    {
      kind: "select",
      key: "platform",
      label: "Platform",
      options: [
        { value: "youtube", label: "YouTube Shorts (15-75s)" },
        { value: "tiktok", label: "TikTok (45-75s)" },
      ],
    },
    { kind: "switch", key: "pinHook", label: "Pin hook caption" },
    { kind: "text", key: "readReceiptText", label: "Read receipt text" },
    { kind: "number", key: "batteryLevel", label: "Battery %" },
  ],
  calculateMetadata: ({ props }) => {
    const built = buildThread(props.beats, props.endHold);
    const seconds = totalSeconds(props, built);
    assertRenderable({
      beats: props.beats,
      hook: props.hook,
      platform: props.platform ?? "youtube",
      pinHook: props.pinHook ?? false,
      segment: props.segment ?? false,
      built,
      totalSeconds: seconds,
    });
    return { durationInFrames: Math.ceil(seconds * IMESSAGE_THREAD_FPS) };
  },
};
