"use client";
import { Sequence, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import type { ChatMessage } from "../../editors/types";
import { SmartAudio } from "../../smart-audio";
import { useDesignFrame } from "../../use-design-frame";
import { ChatDemo, type ChatMessageItem } from "../_chat-demo/ChatDemo";
import { ChatFill } from "../_chat-demo/ChatFill";
import { threadAsset } from "../_imessage-thread/asset";

export type WhatsAppMessagesProps = {
  contactName: string;
  contactAvatar?: string;
  messages: ChatMessage[];
  theme: "light" | "dark";
  orientation?: "landscape" | "portrait";
  /** How much the chat UI is scaled up inside the canvas (landscape only). */
  scale?: number;
  /** Universal Style — background (chat screen), text, font, accent. */
  clipStyle?: ClipStyle;
  /** Play sent/received pops. Defaults on. */
  sounds?: boolean;
};

function buildItems(messages: ChatMessage[], frame: number): ChatMessageItem[] {
  const out: ChatMessageItem[] = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i]!;
    if (m.history) {
      out.push({
        id: i,
        from: m.side === "right" ? "me" : "them",
        text: m.text,
        typing: false,
        time: m.time,
        reaction: m.reaction,
        divider: m.divider,
        ticks: m.side === "right" ? "read" : undefined,
      });
      continue;
    }
    if (frame < m.delay) continue;
    const local = frame - m.delay;
    const isTyping = local < m.typingFrames;
    // Receipts: "sent" for the first beat, then read once the other side has
    // replied at all — every earlier outgoing message is read, not just the last.
    const replied = messages
      .slice(i + 1)
      .some((later) => later.side === "left" && !later.history);
    const ticks =
      m.side === "right"
        ? local < m.typingFrames + 18
          ? "sent"
          : replied
            ? "read"
            : "delivered"
        : undefined;
    out.push({
      id: i,
      from: m.side === "right" ? "me" : "them",
      text: m.text,
      typing: isTyping,
      enterFrames: local,
      revealFrames: isTyping ? undefined : local - m.typingFrames,
      time: m.time,
      ticks,
      reaction: m.reaction,
      divider: m.divider,
      image: m.image,
      voice: m.voice,
      document: m.document,
      forwarded: m.forwarded,
    });
  }
  return out;
}

function MessageSounds({ messages }: { messages: ChatMessage[] }) {
  return (
    <>
      {messages.map((m, i) =>
        m.history ? null : (
          <Sequence
            key={`wa-sfx-${i}`}
            from={m.delay + m.typingFrames}
            durationInFrames={36}
            name="wa-sfx"
            layout="none"
          >
            <SmartAudio
              src={threadAsset(
                m.side === "right" ? "sounds/sent.mp3" : "sounds/received.mp3",
              )}
              volume={0.5}
            />
          </Sequence>
        ),
      )}
    </>
  );
}

export const WhatsAppMessages: React.FC<WhatsAppMessagesProps> = ({
  contactName,
  contactAvatar = "https://avatars.githubusercontent.com/aryanranderiya?s=200",
  messages,
  theme,
  orientation = "landscape",
  scale = 2,
  clipStyle,
  sounds = true,
}) => {
  const { width } = useVideoConfig();
  const frame = useDesignFrame();
  const designWidth = Math.min(width / scale, 470);
  const items = buildItems(messages, frame);
  const dark = theme === "dark";

  // Authentic WhatsApp palettes. Light outgoing is the pale #d9fdd3 (not the
  // brand green — that reads as Telegram); dark mode is #005c4b / #1f2c34 on
  // #0b141a. clipStyle still overrides background/text/font/accent.
  const s = resolveClipStyle(clipStyle, {
    background: dark ? "#0B141A" : "#DCF2E0",
    color: dark ? "#e9edef" : "#0b141a",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    accent: "#25d366",
  });

  return (
    <>
      <ChatFill
        backdrop={s.background}
        chromeColor={dark ? "#1F2C34" : "#F7F7F7"}
        scale={scale}
      >
        <ChatDemo
          platform="whatsapp"
          title={contactName}
          headerAvatar={contactAvatar}
          messages={items}
          theme={theme}
          clip={s}
          designWidth={designWidth}
        />
      </ChatFill>
      {sounds && <MessageSounds messages={messages} />}
    </>
  );
};
