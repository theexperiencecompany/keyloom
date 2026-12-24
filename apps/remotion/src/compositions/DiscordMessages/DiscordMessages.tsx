import { useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import type { ChatMessage } from "../../editors/types";
import { useDesignFrame } from "../../use-design-frame";
import { ChatDemo, type ChatMessageItem } from "../_chat-demo/ChatDemo";
import { ChatFill } from "../_chat-demo/ChatFill";
import { DISCORD_STYLE } from "../_chat-demo/defaults";

export type DiscordMessagesProps = {
  contactName: string;
  messages: ChatMessage[];
  orientation?: "landscape" | "portrait";
  scale?: number;
  leftAvatar?: string;
  rightAvatar?: string;
  /** Universal Style — background (chat screen), text, font, accent. */
  clipStyle?: ClipStyle;
};

const DEFAULT_LEFT_AVATAR = "default-avatar.png";
const DEFAULT_RIGHT_AVATAR = "gaia-glow.png";

function buildItems(
  messages: ChatMessage[],
  frame: number,
  leftAvatar: string,
  rightAvatar: string,
): ChatMessageItem[] {
  const out: ChatMessageItem[] = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i]!;
    if (frame < m.delay) continue;
    const local = frame - m.delay;
    const isTyping = local < m.typingFrames;
    const isMe = m.side === "right";
    out.push({
      id: i,
      from: isMe ? "me" : "them",
      author: isMe ? "gaia" : "aryan",
      bot: isMe,
      divider: m.divider,
      avatar: isMe ? rightAvatar : leftAvatar,
      text: m.text,
      typing: isTyping,
      time: m.time ?? "9:41",
      enterFrames: local,
    });
  }
  return out;
}

export const DiscordMessages: React.FC<DiscordMessagesProps> = ({
  contactName,
  messages,
  orientation = "landscape",
  scale = 2,
  leftAvatar = DEFAULT_LEFT_AVATAR,
  rightAvatar = DEFAULT_RIGHT_AVATAR,
  clipStyle,
}) => {
  const { width } = useVideoConfig();
  const frame = useDesignFrame();
  const designWidth = Math.min(width / scale, 470);
  const items = buildItems(messages, frame, leftAvatar, rightAvatar);
  const s = resolveClipStyle(clipStyle, DISCORD_STYLE);

  return (
    <ChatFill backdrop={s.background} scale={scale} orientation={orientation}>
      <ChatDemo
        platform="discord"
        title={contactName}
        headerAvatar={rightAvatar}
        messages={items}
        clip={s}
        designWidth={designWidth}
      />
    </ChatFill>
  );
};
