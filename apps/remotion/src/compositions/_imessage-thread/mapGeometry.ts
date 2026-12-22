// Everything the map card and the prebake script must agree on: the image's size, which
// file a map's image is, and where a coordinate lands on it (web mercator, 256pt tiles).
import type { MapPin, MapSpec } from "./types";

export const MAP_W = 262;
export const MAP_H = 176;
/** Part of the image name, so changing the basemap source or its styling re-bakes instead of reusing old files. */
export const MAP_SOURCE = "osm-apple-v1";

export const TILE_PT = 256;
const MAX_LAT = 85.0511;

// Apple Maps place marker: a round orange badge centred on the coordinate, its name underneath.
export const POI_RADIUS = 11;
export const POI_RING = 1.5;
export const POI_LABEL_PT = 9.5;
export const POI_LABEL_GAP = 2;
export const POI_LABEL_LINE = 12;
/** Rough rendered width of a place name in pt (SF Pro Text semibold at POI_LABEL_PT). */
export const poiLabelWidth = (label: string) => label.length * 5.6;

export const PIN_DROP_START = 0.35; // seconds after the card lands
export const PIN_DROP_STAGGER = 0.2;
export const PIN_DROP_SETTLE = 0.7;
/** The least a map beat's hold may be: every pin has dropped and the viewer has had a beat to read it. */
export const MAP_READ_SECONDS = 0.6;

export const mapMinHold = (pins: number) =>
  PIN_DROP_START +
  Math.max(0, pins - 1) * PIN_DROP_STAGGER +
  PIN_DROP_SETTLE +
  MAP_READ_SECONDS;

/** Web-mercator position of a coordinate in pt on a world that is 256 * 2^zoom pt wide. */
export function worldPoint(lat: number, lng: number, zoom: number) {
  const world = TILE_PT * 2 ** zoom;
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * world,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world,
  };
}

/** A pin's position on the map image in pt, from the image's top-left. */
export function pinPoint(map: MapSpec, pin: MapPin) {
  const centre = worldPoint(map.center[0], map.center[1], map.zoom);
  const at = worldPoint(pin.lat, pin.lng, map.zoom);
  return { x: MAP_W / 2 + at.x - centre.x, y: MAP_H / 2 + at.y - centre.y };
}

// FNV-1a, so the browser bundle and the bun script derive the same name with no node import.
function fnv1a(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** The basemap SVG's path under public/imessage-thread/. Pins are drawn over it, so only centre and zoom pick the file. */
export const mapImagePath = (map: MapSpec) =>
  `maps/${fnv1a(
    JSON.stringify([map.center, map.zoom, MAP_W, MAP_H, MAP_SOURCE]),
  )}.svg`;
