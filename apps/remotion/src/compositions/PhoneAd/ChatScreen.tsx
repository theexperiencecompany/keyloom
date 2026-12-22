import { useMemo } from "react";
import { Freeze, useVideoConfig } from "remotion";
import { ChatDemo } from "../_chat-demo/ChatDemo";
import { type Beat, buildThread } from "../_imessage-thread/build";
import { SF_TEXT } from "../_imessage-thread/fonts";
import { Phone, SCREEN_W } from "../_imessage-thread/Phone";
import { Thread } from "../_imessage-thread/Thread";

export type ChatApp = "imessage" | "whatsapp" | "telegram";

/** The chat wallpaper each app ships with. */
const WALLPAPER = { whatsapp: "#EFE7DD", telegram: "#9CC5E8" };
const CLOCK = "9:41";
/** WhatsApp and Telegram set type smaller than iMessage; an ad is read at thumbnail size. */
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
      <Phone shadow={false} time={CLOCK}>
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
            messages={built.items.flatMap((item) =>
              item.kind === "text"
                ? [
                    {
                      id: item.id,
                      from: item.from === "user" ? "me" : "them",
                      text: item.text,
                      time: CLOCK,
                      ticks: "read",
                    } as const,
                  ]
                : [],
            )}
            clip={{
              background: WALLPAPER[app],
              color: "#0B141A",
              fontFamily: SF_TEXT,
              accent: "#25D366",
            }}
            designWidth={SCREEN_W * ZOOM}
            embedded
          />
        )}
      </Phone>
    </Freeze>
  );
}
