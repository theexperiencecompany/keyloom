import type { CompositionInfo } from "../../schema";
import type { TelegramMessagesProps } from "./TelegramMessages";

export const TELEGRAM_MESSAGES_DURATION = 660;
export const TELEGRAM_MESSAGES_FPS = 60;
export const TELEGRAM_MESSAGES_WIDTH = 1080;
export const TELEGRAM_MESSAGES_HEIGHT = 1920;

export const telegramMessagesDefaultProps: TelegramMessagesProps = {
  contactName: "GAIA",
  contactAvatar: "imessage-thread/avatars/gaia-avatar.webp",
  messages: [
    {
      text: "flights to Bangalore tomorrow before 10, cheapest",
      side: "right",
      typingFrames: 45,
      delay: 30,
      time: "9:41 AM",
    },
    {
      text: "5am Akasa, lands 7:10, ₹5,312 each. Details filled, just pay",
      side: "left",
      typingFrames: 55,
      delay: 150,
      time: "9:42 AM",
      reaction: "👍",
    },
    {
      text: "paid",
      side: "right",
      typingFrames: 35,
      delay: 330,
      time: "9:43 AM",
    },
  ],
  orientation: "portrait",
  scale: 2.9,
  sounds: true,
};

export const telegramMessagesInfo: CompositionInfo<TelegramMessagesProps> = {
  id: "TelegramMessages",
  category: "social",
  title: "Telegram Messages",
  description:
    "An animated Telegram-style chat conversation with tailed bubbles, in-bubble timestamps, and the signature blue check marks.",
  durationInFrames: TELEGRAM_MESSAGES_DURATION,
  fps: TELEGRAM_MESSAGES_FPS,
  width: TELEGRAM_MESSAGES_WIDTH,
  height: TELEGRAM_MESSAGES_HEIGHT,
  defaultProps: telegramMessagesDefaultProps,
  phoneFitMode: "cover",
  fields: [
    { kind: "text", key: "contactName", label: "Contact name" },
    { kind: "text", key: "contactAvatar", label: "Avatar URL" },
    { kind: "chat", key: "messages", label: "Messages" },
    {
      kind: "select",
      key: "orientation",
      label: "Orientation",
      options: [
        { value: "landscape", label: "Landscape" },
        { value: "portrait", label: "Portrait (phone)" },
      ],
    },
    {
      kind: "number",
      key: "scale",
      label: "UI scale (landscape)",
      min: 0.5,
      max: 3,
    },
    { kind: "switch", key: "sounds", label: "Message sounds" },
  ],
};
