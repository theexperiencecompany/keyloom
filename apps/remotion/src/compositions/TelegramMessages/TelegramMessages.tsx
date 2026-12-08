import { Sequence, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import type { ChatMessage } from "../../editors/types";
import { SmartAudio } from "../../smart-audio";
import { useDesignFrame } from "../../use-design-frame";
import { ChatDemo, type ChatMessageItem } from "../_chat-demo/ChatDemo";
import { ChatFill } from "../_chat-demo/ChatFill";
import { threadAsset } from "../_imessage-thread/asset";

export type TelegramMessagesProps = {
  contactName: string;
  contactAvatar?: string;
  messages: ChatMessage[];
  orientation?: "landscape" | "portrait";
  scale?: number;
  /** Universal Style — background (chat wallpaper), text, font, accent. */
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

export const TelegramMessages: React.FC<TelegramMessagesProps> = ({
  contactName,
  contactAvatar = "https://avatars.githubusercontent.com/aryanranderiya?s=200",
  messages,
  orientation = "landscape",
  scale = 2,
  clipStyle,
  sounds = true,
}) => {
  const { width } = useVideoConfig();
  const frame = useDesignFrame();
  const designWidth = Math.min(width / scale, 470);
  const items = buildItems(messages, frame);

  // Authentic Telegram defaults; clipStyle overrides the chat wallpaper,
  // primary text, root font, and the Telegram-blue accent (header/composer icons).
  const s = resolveClipStyle(clipStyle, {
    background: "#8DB3E0",
    color: "#060606",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
    accent: "#037EE5",
  });

  return (
    <>
      <ChatFill backdrop={s.background} chromeColor="#FFFFFF" scale={scale}>
        <ChatDemo
          platform="telegram"
          title={contactName}
          headerAvatar={contactAvatar}
          messages={items}
          clip={s}
          designWidth={designWidth}
        />
      </ChatFill>
      {sounds &&
        messages.map((m, i) =>
          m.history ? null : (
            <Sequence
              key={`tg-sfx-${i}`}
              from={m.delay + m.typingFrames}
              durationInFrames={36}
              name="tg-sfx"
              layout="none"
            >
              <SmartAudio
                src={threadAsset(
                  m.side === "right"
                    ? "sounds/sent.mp3"
                    : "sounds/received.mp3",
                )}
                volume={0.5}
              />
            </Sequence>
          ),
        )}
    </>
  );
};
