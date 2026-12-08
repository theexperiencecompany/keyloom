import type { CompositionInfo } from "../../schema";
import type { WhatsAppMessagesProps } from "./WhatsAppMessages";

export const WHATSAPP_MESSAGES_DURATION = 660;
export const WHATSAPP_MESSAGES_FPS = 60;
export const WHATSAPP_MESSAGES_WIDTH = 1080;
export const WHATSAPP_MESSAGES_HEIGHT = 1920;

export const whatsappMessagesDefaultProps: WhatsAppMessagesProps = {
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
      reaction: "❤️",
    },
    {
      text: "paid",
      side: "right",
      typingFrames: 35,
      delay: 330,
      time: "9:43 AM",
    },
  ],
  theme: "light",
  orientation: "portrait",
  scale: 2.9,
  sounds: true,
};

export const whatsappMessagesInfo: CompositionInfo<WhatsAppMessagesProps> = {
  id: "WhatsAppMessages",
  category: "social",
  agentNotes:
    "WhatsApp DM with the signature green sent bubble. Use for personal-tone briefs, consumer apps, or 'a friend told me' beats. Keep messages short like real WhatsApp DMs.",
  title: "WhatsApp Messages",
  description:
    "An animated WhatsApp-style chat conversation with green bubbles, read receipts, and stacking spring physics.",
  durationInFrames: WHATSAPP_MESSAGES_DURATION,
  fps: WHATSAPP_MESSAGES_FPS,
  width: WHATSAPP_MESSAGES_WIDTH,
  height: WHATSAPP_MESSAGES_HEIGHT,
  defaultProps: whatsappMessagesDefaultProps,
  phoneFitMode: "cover",
  fields: [
    { kind: "text", key: "contactName", label: "Contact name" },
    { kind: "text", key: "contactAvatar", label: "Avatar URL" },
    { kind: "chat", key: "messages", label: "Messages" },
    {
      kind: "select",
      key: "theme",
      label: "Theme",
      options: [
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ],
    },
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
