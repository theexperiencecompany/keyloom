// The card iMessage shows for a shared Apple Maps place or list of places: a map on top,
// orange Apple Maps place markers popped onto it, and a footer row with the name, a detail line and the Maps icon.
// The map is a prebaked SVG (scripts/prebake-imessage-map.ts); markers are placed on it with
// the same web-mercator maths, so they land on their coordinates.
import { Img, interpolate, spring } from "remotion";
import { DESIGN_FPS } from "../../use-design-frame";
import { threadAsset } from "./asset";
import { SF_TEXT, tracking } from "./fonts";
import { LinkCard } from "./LinkCard";
import type { Look } from "./look";
import {
  MAP_H,
  MAP_W,
  mapImagePath,
  PIN_DROP_STAGGER,
  PIN_DROP_START,
  POI_LABEL_GAP,
  POI_LABEL_LINE,
  POI_LABEL_PT,
  POI_RADIUS,
  POI_RING,
  pinPoint,
} from "./mapGeometry";
import type { MapPin, MapSpec } from "./types";

// Apple Maps' food marker orange, top to bottom, and its darker label colour.
const POI_TOP = "#FFA42B";
const POI_BOTTOM = "#FF6E12";
const POI_LABEL = "#B9570C";
const POI_GLYPH = "sf/fork.knife.png";
const POI_GLYPH_H = 12;
const ATTRIBUTION = "© OpenStreetMap";

const halo = (px: number) =>
  [
    [-px, 0],
    [px, 0],
    [0, -px],
    [0, px],
    [-px, -px],
    [px, px],
    [-px, px],
    [px, -px],
  ]
    .map(([x, y]) => `${x}px ${y}px 0 #fff`)
    .join(", ");

// The real Apple Maps app icon (from macOS Maps.app), cropped to its squircle.
function AppleMapsIcon() {
  return (
    <Img
      src={threadAsset("brand/apple-maps.png")}
      style={{ width: 34, height: 34, flexShrink: 0, display: "block" }}
    />
  );
}

function Pin({
  pin,
  index,
  x,
  y,
  elapsed,
}: {
  pin: MapPin;
  index: number;
  x: number;
  y: number;
  elapsed: number;
}) {
  const since = elapsed - (PIN_DROP_START + index * PIN_DROP_STAGGER);
  if (since < 0) return null;
  // Underdamped spring: the marker pops past full size and settles, like Maps placing a result.
  const pop = spring({
    frame: Math.round(since * DESIGN_FPS),
    fps: DESIGN_FPS,
    config: { damping: 10, stiffness: 190, mass: 0.6 },
  });
  const labelOpacity = interpolate(pop, [0.6, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const size = (POI_RADIUS + POI_RING) * 2;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.28)",
          transform: `scale(${pop})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: POI_RADIUS * 2,
            height: POI_RADIUS * 2,
            borderRadius: "50%",
            background: `linear-gradient(${POI_TOP}, ${POI_BOTTOM})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={threadAsset(POI_GLYPH)}
            style={{ height: POI_GLYPH_H, display: "block" }}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: y + POI_RADIUS + POI_RING + POI_LABEL_GAP,
          left: x - MAP_W,
          width: MAP_W * 2,
          textAlign: "center",
          fontFamily: SF_TEXT,
          fontSize: POI_LABEL_PT,
          lineHeight: `${POI_LABEL_LINE}px`,
          fontWeight: 600,
          letterSpacing: tracking(POI_LABEL_PT),
          color: POI_LABEL,
          textShadow: halo(1.1),
          whiteSpace: "nowrap",
          opacity: labelOpacity,
        }}
      >
        {pin.label}
      </div>
    </>
  );
}

export function MapCard({
  map,
  elapsed,
  progress = 1,
  tail = true,
  look,
}: {
  map: MapSpec;
  /** Seconds since the card landed; drives the pin drops. */
  elapsed: number;
  progress?: number;
  tail?: boolean;
  look: Look;
}) {
  return (
    <LinkCard
      title={map.title}
      domain={map.subtitle}
      progress={progress}
      width={MAP_W}
      imageAspect={MAP_W / MAP_H}
      tail={tail}
      look={look}
      accessory={<AppleMapsIcon />}
      media={
        <>
          <Img
            src={threadAsset(mapImagePath(map))}
            style={{ display: "block", width: MAP_W, height: MAP_H }}
          />
          {map.pins.map((pin, i) => {
            const { x, y } = pinPoint(map, pin);
            return (
              <Pin
                key={`${pin.lat},${pin.lng}`}
                pin={pin}
                index={i}
                x={x}
                y={y}
                elapsed={elapsed}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              right: 4,
              bottom: 2,
              fontFamily: SF_TEXT,
              fontSize: 5.5,
              lineHeight: "7px",
              color: "rgba(60,60,67,0.7)",
            }}
          >
            {ATTRIBUTION}
          </div>
        </>
      }
    />
  );
}
