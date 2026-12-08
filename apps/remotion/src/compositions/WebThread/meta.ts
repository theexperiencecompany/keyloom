import type { CompositionInfo } from "../../schema";
import { webThreadFrames } from "./timing";
import type { WebThreadProps } from "./WebThread";
import type { WebToolRow } from "./webshell";

export const WEB_THREAD_FPS = 60;
export const WEB_THREAD_WIDTH = 1080;
export const WEB_THREAD_HEIGHT = 1920;

const defaultToolRows: WebToolRow[] = [
  {
    icon: "googlecalendar.webp",
    label: "Checked calendar for conflicts",
    sub: "Googlecalendar",
  },
  { icon: "todoist.svg", label: "Listed open todos", sub: "Todoist" },
  {
    icon: "search.webp",
    label: "Searched for cheapest flights",
    sub: "Search",
  },
];

export const webThreadDefaultProps: WebThreadProps = {
  messages: [
    {
      text: "need flights to Bangalore for the pitch tomorrow, cheapest one before 10",
      side: "right",
      typingFrames: 0,
      delay: 0,
    },
    {
      text: "Found one. The 5am Akasa flight lands at 7:10, and it's the cheapest at ₹5,312. I've filled in both your details — you just need to pay 👇",
      side: "left",
      typingFrames: 0,
      delay: 0,
    },
  ],
  loadingText: "Checking your calendar…",
  toolTitle: "Used 3 tools",
  toolRows: defaultToolRows,
  startExpanded: false,
};

export const webThreadInfo: CompositionInfo<WebThreadProps> = {
  id: "WebThread",
  category: "social",
  title: "GAIA Web Thread",
  description:
    "GAIA web app chat with exact web styling: cyan user bubbles with avatar, dark bot bubbles with the GAIA logo, shimmer loading, Used-N-tools thread (collapsible), tapback reactions, and the real composer.",
  durationInFrames: webThreadFrames(webThreadDefaultProps.messages),
  fps: WEB_THREAD_FPS,
  width: WEB_THREAD_WIDTH,
  height: WEB_THREAD_HEIGHT,
  defaultProps: webThreadDefaultProps,
  agentNotes:
    "GAIA web parity scene. Values measured from apps/web. Use for web product demos; keep startExpanded=false to show the tool thread collapsing open.",
  phoneFitMode: "cover",
  fields: [
    { kind: "chat", key: "messages", label: "Messages" },
    { kind: "text", key: "loadingText", label: "Loading text" },
    { kind: "text", key: "toolTitle", label: "Tool thread title" },
    {
      kind: "switch",
      key: "startExpanded",
      label: "Start with tools expanded",
    },
  ],
  calculateMetadata: ({ props }) => ({
    durationInFrames: webThreadFrames((props as WebThreadProps).messages ?? []),
  }),
};
