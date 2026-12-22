// GAIA's phone-call status card: a received-grey bubble holding a status icon,
// who is being called, and a timer. One card morphs through every step of the call. Sized like the link card so it sits in the
// same column with the same droplet tail.
import { Img, interpolate, interpolateColors, staticFile } from "remotion";
import { DropletTail, META_GREY, TAIL_LEFT } from "./Bubble";
import { type CallState, callStateAt, timerAt } from "./callTimeline";
import { SF_TEXT, tracking } from "./fonts";
import { type Look, RECEIVED_GREY } from "./look";
import type { CallStatus, CallStep } from "./types";

const CARD_WIDTH = 262;
const ICON_SIZE = 40;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_MINUTE = 60;

const RING_PERIOD = 1.4;
const RING_BURST = 0.7;
const RING_HZ = 6.5;
const RING_DEGREES = 15;
const PULSE_GROWTH = 0.4;
const PULSE_OPACITY = 0.35;

const STATUS_LABEL: Record<CallStatus, string> = {
  ringing: "Calling…",
  hold: "On hold",
  connected: "Connected",
  ended: "Call ended",
};

const STATUS_COLOR: Record<CallStatus, string> = {
  ringing: "#34C759",
  connected: "#34C759",
  hold: "#FF9500",
  ended: "#FF3B30",
};

// Apple's own SF Symbols (phone.fill, phone.down.fill, pause.fill), rendered by macOS at medium weight
// into white PNGs under public/imessage-thread/sf. Width is the glyph's share of the 24pt circle.
const GLYPH: Record<CallStatus, { file: string; width: number }> = {
  ringing: { file: "phone.fill", width: 0.5 },
  connected: { file: "phone.fill", width: 0.5 },
  hold: { file: "pause.fill", width: 0.38 },
  ended: { file: "phone.down.fill", width: 0.6 },
};

/** 42 -> "0:42", 194 -> "3:14", 4325 -> "1:12:05". */
export function formatCallTimer(totalSeconds: number) {
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / SECONDS_PER_HOUR);
  const m = Math.floor((s % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const sec = String(s % SECONDS_PER_MINUTE).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

const subtitleOf = (status: CallStatus, timer: number | null) =>
  timer === null
    ? STATUS_LABEL[status]
    : `${STATUS_LABEL[status]} · ${formatCallTimer(timer)}`;

/** iOS incoming-call handset shake: a quick rocking burst, then a rest, repeating. */
function ringAngle(seconds: number) {
  const c = seconds % RING_PERIOD;
  if (c >= RING_BURST) return 0;
  const envelope = Math.min(1, Math.sin((Math.PI * c) / RING_BURST) * 1.6);
  return Math.sin(2 * Math.PI * RING_HZ * c) * RING_DEGREES * envelope;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Ringing shows while it is the current step and fades out with the crossfade into the next one. */
function ringStrength({ step, prev, blend }: CallState) {
  if (step.status === "ringing") return 1;
  return prev?.status === "ringing" ? 1 - blend : 0;
}

function Glyph({ status, opacity }: { status: CallStatus; opacity: number }) {
  const { file, width } = GLYPH[status];
  return (
    <Img
      src={staticFile(`imessage-thread/sf/${file}.png`)}
      style={{
        gridArea: "1 / 1",
        width: ICON_SIZE * width,
        opacity,
      }}
    />
  );
}

function StatusIcon({ state, elapsed }: { state: CallState; elapsed: number }) {
  const { step, prev, blend } = state;
  const ring = ringStrength(state);
  const phase = (elapsed % RING_PERIOD) / RING_PERIOD;
  const sameGlyph = prev && GLYPH[prev.status].file === GLYPH[step.status].file;
  return (
    <div
      style={{
        position: "relative",
        flexShrink: 0,
        width: ICON_SIZE,
        height: ICON_SIZE,
      }}
    >
      {ring > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: ICON_SIZE / 2,
            background: STATUS_COLOR.ringing,
            opacity: PULSE_OPACITY * (1 - phase) * ring,
            transform: `scale(${1 + PULSE_GROWTH * phase})`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: ICON_SIZE / 2,
          background: prev
            ? interpolateColors(
                blend,
                [0, 1],
                [STATUS_COLOR[prev.status], STATUS_COLOR[step.status]],
              )
            : STATUS_COLOR[step.status],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "grid",
            placeItems: "center",
            width: ICON_SIZE,
            height: ICON_SIZE,
            transform: `rotate(${ringAngle(elapsed) * ring}deg)`,
          }}
        >
          {prev && (
            <Glyph status={prev.status} opacity={sameGlyph ? 1 : 1 - blend} />
          )}
          <Glyph
            status={step.status}
            opacity={prev && !sameGlyph ? blend : 1}
          />
        </div>
      </div>
    </div>
  );
}

function Subtitle({ state }: { state: CallState }) {
  const { step, into, prev, prevTimer, blend } = state;
  const layer = (text: string, opacity: number, shift: number) => (
    <div
      style={{
        gridArea: "1 / 1",
        opacity,
        transform: `translateY(${shift}px)`,
        filter: `blur(${(1 - opacity) * 3}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
  return (
    <div style={{ display: "grid" }}>
      {prev &&
        layer(
          subtitleOf(prev.status, prevTimer),
          clamp01(1 - blend * 1.8),
          -3 * blend,
        )}
      {layer(
        subtitleOf(step.status, timerAt(step, into)),
        prev ? clamp01((blend - 0.3) / 0.7) : 1,
        prev ? 3 * (1 - blend) : 0,
      )}
    </div>
  );
}

export function CallCard({
  contact,
  steps,
  elapsed,
  progress = 1,
  tail = true,
  look,
}: {
  contact: string;
  steps: CallStep[];
  /** Seconds since the card landed. */
  elapsed: number;
  progress?: number;
  tail?: boolean;
  look: Look;
}) {
  const p = Math.max(0, progress);
  const state = callStateAt(steps, elapsed);
  return (
    <div
      style={{
        position: "relative",
        width: CARD_WIDTH,
        opacity: Math.min(1, p * 2.5),
        transform: `translateY(${interpolate(p, [0, 1], [10, 0])}px) scale(${interpolate(p, [0, 1], [0.86, 1])})`,
        transformOrigin: "0% 100%",
      }}
    >
      {tail && look === "ios26" && (
        <DropletTail side="left" color={RECEIVED_GREY} />
      )}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 11,
          padding: "10px 16px 10px 10px",
          background: RECEIVED_GREY,
          borderRadius: 18,
          fontFamily: SF_TEXT,
        }}
      >
        <StatusIcon state={state} elapsed={elapsed} />
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 17,
              lineHeight: "22px",
              fontWeight: 600,
              letterSpacing: tracking(17),
              color: "#000",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {contact}
          </div>
          <div
            style={{
              fontSize: 15,
              lineHeight: "20px",
              letterSpacing: tracking(15),
              color: META_GREY,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <Subtitle state={state} />
          </div>
        </div>
      </div>
      {tail && look === "ios18" && (
        <span
          style={{
            position: "absolute",
            bottom: 0,
            left: -7,
            width: 20,
            height: 18,
            background: RECEIVED_GREY,
            clipPath: `path('${TAIL_LEFT}')`,
          }}
        />
      )}
    </div>
  );
}
