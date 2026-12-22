import { HEADER_BOTTOM } from "./HeaderIOS26";
import { HookText } from "./HookText";
import { SCREEN_W } from "./Phone";

const HOOK_FONT_PT = 27;
const SIDE_MARGIN_PT = 24;
const BAND_GAP_PT = 10;

/**
 * The hook caption in its own band under the header, so it can never sit over a bubble.
 * The band takes its room from the thread; at `visible` 0 it has given all of it back.
 * Its grid row is `visible` fractions of the content height (a sum of fr below 1 scales it).
 */
export function HookBand({ text, visible }: { text: string; visible: number }) {
  return (
    <div
      style={{
        position: "relative",
        zIndex: 25,
        flexShrink: 0,
        display: "grid",
        gridTemplateRows: `${visible}fr`,
        opacity: visible,
      }}
    >
      <div style={{ minHeight: 0, overflow: "hidden" }}>
        <div
          style={{
            width: SCREEN_W,
            boxSizing: "border-box",
            padding: `${HEADER_BOTTOM + BAND_GAP_PT}px ${SIDE_MARGIN_PT}px ${BAND_GAP_PT}px`,
          }}
        >
          <HookText text={text} fontSize={HOOK_FONT_PT} />
        </div>
      </div>
    </div>
  );
}
