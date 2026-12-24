"use client";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, useVideoConfig } from "remotion";
import { type ClipStyle, resolveClipStyle } from "../../clip-style";
import { SmartAudio } from "../../smart-audio";
import { SmartVideo } from "../../smart-video";
import { DESIGN_FPS, useDesignFrame } from "../../use-design-frame";
import { threadAsset } from "../_imessage-thread/asset";
import {
  type Beat,
  type BuiltThread,
  buildThread,
  MEME_SOUNDS,
} from "../_imessage-thread/build";
import { SF_TEXT } from "../_imessage-thread/fonts";
import { HEADER_BOTTOM } from "../_imessage-thread/HeaderIOS26";
import { HookText } from "../_imessage-thread/HookText";
import { type Look, lookFromTheme } from "../_imessage-thread/look";
import { Outro } from "../_imessage-thread/Outro";
import { PHONE_BEZEL, Phone, SCREEN_W } from "../_imessage-thread/Phone";
import { StatusBar } from "../_imessage-thread/StatusBar";
import {
  captionCarriesIntoChat,
  chatCaptionSeconds,
  type IMessageThreadHook,
  type IMessageThreadMusic,
  type IMessageThreadOutro,
  type Platform,
  resolveOutro,
  videoHookSeconds,
} from "../_imessage-thread/segments";
import { Thread } from "../_imessage-thread/Thread";
import type { ThreadItem } from "../_imessage-thread/types";
import { TEXT_VARIANTS } from "../Text/Text";
import {
  TextSoftBlurIn,
  textSoftBlurInFrames,
} from "../TextSoftBlurIn/TextSoftBlurIn";

export type IMessageThreadProps = {
  beats: Beat[];
  contactName: string;
  /** Path under public/imessage-thread/. */
  contactAvatar: string;
  /** "phone": iPhone mockup on a soft backdrop. "fullscreen": the screen itself, like a screen recording. */
  layout: "phone" | "fullscreen";
  hook?: IMessageThreadHook;
  /** Blur-in title card before the chat ("daily briefings are here"). */
  title?: {
    headline: string;
    subtitle?: string;
    size?: number;
    /** Any Text picker animation value. Defaults to soft-blur. */
    animation?: string;
  };
  /** Sets the allowed total duration: tiktok 45-75s, youtube 15-75s. Defaults to "youtube". */
  platform?: Platform;
  /** Keep the hook caption at the top of the screen from the end of the hook until the video ends. */
  pinHook?: boolean;
  /** Rendered as one part of a multi-thread video; skips the whole-video length check. */
  segment?: boolean;
  /** Seconds the last message stays after it has been read; short for a video that loops back to its first frame. */
  endHold?: number;
  /** Logo call to action after the chat. `null` means none; a multi-thread video gives it only to its last part. */
  outro?: IMessageThreadOutro | null;
  /** Background music under the whole video; loops if shorter. */
  music?: IMessageThreadMusic;
  /** Play the iMessage send, receive and tapback sounds. */
  sounds?: boolean;
  /** Text under the latest sent bubble in place of "Read <time>", e.g. "sign up at heygaia.io". */
  readReceiptText?: string;
  /** Status-bar battery percentage; 0 shows the iOS low-battery look, anything else a full battery. */
  batteryLevel?: number;
  clipStyle?: ClipStyle;
  /** Curated theme id from meta.themes: "ios26" (default) or "ios18". */
  clipTheme?: string;
};

const PHONE_W = 390;
const PHONE_H = 815;
const PHONE_BOTTOM_MARGIN = 0.02;
const HOOK_FADE_S = 0.25;
const HOOK_HEADER_GAP = 0.02; // of frame height, between the header's name pill and the caption
// Opening caption centre (fraction of height): mid-screen, clear of the header and the first bubbles.
const HOOK_OPENING_CENTER = 0.42;
const FULLSCREEN_MIN_H = 640;
const SFX_SECONDS = 0.6;
const MEME_SFX_SECONDS = 2.5;

// Where the chat sits in the frame: pt-to-px scale and top edge, shared by the chat and the captions that must clear its header.
function chatFrame(
  layout: IMessageThreadProps["layout"],
  width: number,
  height: number,
  hasOverlay: boolean,
) {
  if (layout === "fullscreen")
    return {
      scale: Math.min(width / SCREEN_W, height / FULLSCREEN_MIN_H),
      top: 0,
      inset: 0,
    };
  const scale = Math.min(
    (width * 0.9) / PHONE_W,
    (height * (hasOverlay ? 0.8 : 0.94)) / PHONE_H,
  );
  return {
    scale,
    top: hasOverlay
      ? height * (1 - PHONE_BOTTOM_MARGIN) - PHONE_H * scale
      : (height - PHONE_H * scale) / 2,
    inset: PHONE_BEZEL,
  };
}

/** Caption top edge (fraction of frame height) just under the chat header's name pill. */
function belowHeaderTop(
  layout: IMessageThreadProps["layout"],
  width: number,
  height: number,
) {
  const { scale, top, inset } = chatFrame(layout, width, height, false);
  return (top + (inset + HEADER_BOTTOM) * scale) / height + HOOK_HEADER_GAP;
}

export const IMessageThread: React.FC<IMessageThreadProps> = ({
  beats,
  contactName,
  contactAvatar,
  layout,
  hook,
  pinHook = false,
  title,
  outro: outroProp,
  endHold,
  music,
  sounds = true,
  readReceiptText,
  batteryLevel = 100,
  clipStyle,
  clipTheme,
}) => {
  const { fps, width, height } = useVideoConfig();
  const outro = resolveOutro(outroProp);
  const built = useMemo(() => buildThread(beats, endHold), [beats, endHold]);
  const chat = (overlay?: IMessageThreadHook) => (
    <Chat
      built={built}
      contactName={contactName}
      contactAvatar={contactAvatar}
      layout={layout}
      overlay={overlay}
      sounds={sounds}
      readReceiptText={readReceiptText}
      batteryLevel={batteryLevel}
      clipStyle={clipStyle}
      look={lookFromTheme(clipTheme)}
    />
  );

  const hookFrames = Math.round(videoHookSeconds(hook) * fps);
  const chatFrames = Math.ceil(built.end * fps);
  const titleFrames = title
    ? Math.round((textSoftBlurInFrames(title.headline) * fps) / DESIGN_FPS)
    : 0;
  const TitleCard = title
    ? (TEXT_VARIANTS[title.animation ?? ""] ?? TextSoftBlurIn)
    : null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {title && TitleCard && (
        <Sequence durationInFrames={titleFrames} name="title">
          <TitleCard
            headline={title.headline}
            subtitle={title.subtitle ?? ""}
            clipStyle={{ backgroundColor: "#08090d", textColor: "#ffffff" }}
            headlineSizeVmin={title.size}
          />
        </Sequence>
      )}
      {hook?.video && (
        <Sequence
          from={titleFrames}
          durationInFrames={hookFrames}
          name="video-hook"
        >
          <AbsoluteFill>
            <SmartVideo
              src={threadAsset(hook.video)}
              muted
              objectFit="cover"
              style={{ width: "100%", height: "100%" }}
            />
            <HookCaption
              text={hook.text}
              top={hook.captionTop ?? HOOK_OPENING_CENTER}
            />
          </AbsoluteFill>
        </Sequence>
      )}
      <Sequence
        from={titleFrames + hookFrames}
        durationInFrames={outro ? chatFrames : undefined}
        name="chat"
      >
        {chat(
          pinHook || (hook?.video && !captionCarriesIntoChat(hook))
            ? undefined
            : hook,
        )}
      </Sequence>
      {outro && (
        <Sequence from={titleFrames + hookFrames + chatFrames} name="outro">
          <Outro url={outro.url} cta={outro.cta} />
        </Sequence>
      )}
      {pinHook && hook && (
        <Sequence from={titleFrames + hookFrames} name="pinned-hook">
          <HookCaption
            text={hook.text}
            top={belowHeaderTop(layout, width, height)}
            align="top"
          />
        </Sequence>
      )}
      {music && <MusicTrack music={music} />}
    </AbsoluteFill>
  );
};

const MUSIC_VOLUME = 0.3;
const MUSIC_FADE_IN_S = 0.6;
const MUSIC_FADE_OUT_S = 1.2;

function MusicTrack({ music }: { music: IMessageThreadMusic }) {
  const { fps, durationInFrames } = useVideoConfig();
  const peak = music.volume ?? MUSIC_VOLUME;
  return (
    <Sequence name="music" layout="none">
      <SmartAudio
        src={threadAsset(music.src)}
        loop
        volume={(f) =>
          peak *
          interpolate(
            f,
            [
              0,
              MUSIC_FADE_IN_S * fps,
              durationInFrames - MUSIC_FADE_OUT_S * fps,
              durationInFrames,
            ],
            [0, 1, 1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        }
      />
    </Sequence>
  );
}

function Chat({
  built,
  contactName,
  contactAvatar,
  layout,
  overlay,
  sounds,
  readReceiptText,
  batteryLevel,
  clipStyle,
  look,
}: {
  built: BuiltThread;
  contactName: string;
  contactAvatar: string;
  layout: IMessageThreadProps["layout"];
  overlay?: IMessageThreadHook;
  sounds: boolean;
  readReceiptText?: string;
  batteryLevel: number;
  clipStyle?: ClipStyle;
  look: Look;
}) {
  const t = useDesignFrame() / DESIGN_FPS;
  const { width, height } = useVideoConfig();
  const s = resolveClipStyle(clipStyle, {
    background:
      "radial-gradient(120% 90% at 50% 40%, #FFFFFF 0%, #F2F2F5 70%, #ECECF0 100%)",
    color: "#000000",
    fontFamily: SF_TEXT,
    accent: "#0A7CFF",
  });
  const clock =
    [...built.clock].reverse().find((c) => t >= c.at)?.time ??
    built.clock[0]?.time ??
    "9:41";
  const overlayVisible = overlay
    ? interpolate(
        t,
        [
          chatCaptionSeconds(overlay) - HOOK_FADE_S,
          chatCaptionSeconds(overlay),
        ],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 0;
  // Fullscreen gives the caption its own band in the thread; the phone mockup keeps it above the phone.
  const thread = (
    <Thread
      script={built.items}
      contactName={contactName}
      contactAvatar={contactAvatar}
      hook={
        overlay && layout === "fullscreen"
          ? { text: overlay.text, visible: overlayVisible }
          : undefined
      }
      look={look}
      readReceiptText={readReceiptText}
    />
  );
  const sfx = sounds && (
    <MessageSounds items={built.items} cues={built.soundCues} />
  );

  if (layout === "fullscreen") {
    // Portrait fills the width. Landscape caps the zoom so the thread stays a
    // legible phone-shaped column, centered on a neutral backdrop.
    const { scale } = chatFrame(layout, width, height, false);
    const columnWidth = SCREEN_W * scale;
    const centered = columnWidth < width - 1;
    return (
      <AbsoluteFill style={{ background: centered ? "#0F1014" : "#fff" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: (width - columnWidth) / 2,
            width: SCREEN_W,
            height: height / scale,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            overflow: "hidden",
            background: "#fff",
            fontFamily: SF_TEXT,
            boxShadow: centered ? "0 0 120px rgba(0,0,0,0.6)" : undefined,
          }}
        >
          {thread}
          <StatusBar time={clock} batteryLevel={batteryLevel} />
        </div>
        {sfx}
      </AbsoluteFill>
    );
  }

  const { scale: phoneScale, top: phoneTop } = chatFrame(
    layout,
    width,
    height,
    !!overlay,
  );
  return (
    <AbsoluteFill style={{ background: s.background }}>
      <div
        style={{
          position: "absolute",
          top: phoneTop,
          left: (width - PHONE_W * phoneScale) / 2,
          transform: `scale(${phoneScale})`,
          transformOrigin: "top left",
        }}
      >
        <Phone time={clock} batteryLevel={batteryLevel}>
          {thread}
        </Phone>
      </div>
      {overlay && (
        <HookCaption
          text={overlay.text}
          top={phoneTop / 2 / height}
          opacity={overlayVisible}
        />
      )}
      {sfx}
    </AbsoluteFill>
  );
}

// Sent swoosh for the user's messages, received note for GAIA's, tap sound for reactions.
function MessageSounds({
  items,
  cues,
}: {
  items: ThreadItem[];
  cues: BuiltThread["soundCues"];
}) {
  const { fps } = useVideoConfig();
  const duration = Math.ceil(SFX_SECONDS * fps);
  return (
    <>
      {items.flatMap((item) => {
        if (item.kind === "divider" || item.at < 0) return [];
        const sound =
          item.kind === "reaction"
            ? "sounds/tapback.mp3"
            : item.kind !== "banner" && item.from === "user"
              ? "sounds/sent.mp3"
              : "sounds/received.mp3";
        return [
          <Sequence
            key={`sfx-${item.id}`}
            from={Math.round(item.at * fps)}
            durationInFrames={duration}
            name="message-sfx"
            layout="none"
          >
            <SmartAudio src={threadAsset(sound)} volume={0.8} />
          </Sequence>,
        ];
      })}
      {cues.map((cue, i) => (
        <Sequence
          key={`meme-${i}-${cue.sound}`}
          from={Math.round(cue.at * fps)}
          durationInFrames={Math.ceil(MEME_SFX_SECONDS * fps)}
          name="meme-sfx"
          layout="none"
        >
          <SmartAudio src={threadAsset(MEME_SOUNDS[cue.sound])} volume={0.9} />
        </Sequence>
      ))}
    </>
  );
}

// Hook caption at `top` (fraction of height), for the phone mockup, the face clip and the pinned caption.
function HookCaption({
  text,
  top = HOOK_OPENING_CENTER,
  align = "center",
  opacity = 1,
}: {
  text: string;
  top?: number;
  /** Whether `top` is the caption's vertical centre or its top edge. */
  align?: "center" | "top";
  opacity?: number;
}) {
  const { width, height } = useVideoConfig();
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: width * 0.08,
        right: width * 0.08,
        top: height * top,
        transform: align === "center" ? "translateY(-50%)" : undefined,
        opacity,
        zIndex: 50,
      }}
    >
      <HookText text={text} fontSize={width * 0.058} />
    </div>
  );
}
