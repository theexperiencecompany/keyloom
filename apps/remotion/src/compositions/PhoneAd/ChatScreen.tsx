import { useMemo } from "react";
import { Freeze, useVideoConfig } from "remotion";
import { ChatDemo } from "../_chat-demo/ChatDemo";
import {
  DISCORD_STYLE,
  SLACK_STYLE,
  TELEGRAM_STYLE,
  WHATSAPP_STYLE,
} from "../_chat-demo/defaults";
import { type Beat, buildThread } from "../_imessage-thread/build";
import { Phone, SCREEN_W } from "../_imessage-thread/Phone";
import { Thread } from "../_imessage-thread/Thread";

export type ChatApp =
  | "imessage"
  | "whatsapp"
  | "telegram"
  | "slack"
  | "discord";

/** Each app's own look; Slack and Discord are shown in their dark theme. */
const STYLES = {
  whatsapp: WHATSAPP_STYLE.light,
  telegram: TELEGRAM_STYLE,
  slack: SLACK_STYLE.dark,
  discord: DISCORD_STYLE,
};
const CLOCK = "9:41";
/** The other apps set type smaller than iMessage; an ad is read at thumbnail size. */
const ZOOM = 1.1;

interface ChatScreenProps {
  app: ChatApp;
  beats: Beat[];
  contactName: string;
  /** Path under public/imessage-thread/. */
  contactAvatar: string;
}

/** An iPhone showing the same finished conversation in one chat app. */
export function ChatScreen({
  app,
  beats,
  contactName,
  contactAvatar,
}: ChatScreenProps) {
  const { fps } = useVideoConfig();
  const built = useMemo(() => buildThread(beats), [beats]);
  return (
    <Freeze frame={Math.ceil(built.end * fps)}>
      <Phone
        shadow={false}
        time={CLOCK}
        systemColor={app === "slack" || app === "discord" ? "white" : "black"}
      >
        {app === "imessage" ? (
          <Thread
            script={built.items}
            contactName={contactName}
            contactAvatar={contactAvatar}
            look="ios26"
            anchor="top"
          />
        ) : (
          <ChatDemo
            platform={app}
            title={contactName}
            headerAvatar={`imessage-thread/${contactAvatar}`}
            theme={app === "slack" ? "dark" : "light"}
            messages={built.items.flatMap((item) => {
              if (item.kind !== "text") return [];
              const isUser = item.from === "user";
              return {
                id: item.id,
                from: isUser ? "me" : "them",
                author: isUser ? "You" : contactName,
                avatar: isUser
                  ? "default-avatar.png"
                  : `imessage-thread/${contactAvatar}`,
                bot: !isUser,
                text: item.text,
                time: CLOCK,
                ticks: "read",
              } as const;
            })}
            clip={STYLES[app]}
            designWidth={SCREEN_W * ZOOM}
            embedded
          />
        )}
      </Phone>
    </Freeze>
  );
}
