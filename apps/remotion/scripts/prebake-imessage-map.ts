// Bakes the basemap an IMessageThread "map" beat draws its pins on.
//   bun run --cwd apps/remotion prebake:map '<map json | beats json | props json | path to such a file>' [--force]
// Reads OpenStreetMap roads, parks and water for the card's area from OpenFreeMap's vector tiles
// (free, no key) and draws them as an SVG in Apple Maps' light palette into public/imessage-thread/<mapImagePath(map)>. The SVG keeps
// street names on their roads (textPath), which a raster bake through librsvg cannot draw.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";
import {
  MAP_H,
  MAP_W,
  mapImagePath,
  worldPoint,
} from "../src/compositions/_imessage-thread/mapGeometry";
import type { MapSpec } from "../src/compositions/_imessage-thread/types";

const PUBLIC_DIR = join(import.meta.dirname, "../public/imessage-thread");
// TileJSON for OpenFreeMap's planet tileset (OpenMapTiles schema, data up to zoom 14).
const TILEJSON_URL = "https://tiles.openfreemap.org/planet";
const TILE_MAX_ZOOM = 14;
const USER_AGENT = "keyloom-imessage-map-prebake";
// Fetch past the card's edges so roads run off the map instead of stopping at it.
const BLEED_PT = 40;
const FONT = '"SF Pro Text", -apple-system, system-ui, sans-serif';

// Sampled from Apple Maps iOS 26 light mode screenshots.
const C = {
  land: "#F3F2E8",
  park: "#C6E4A2",
  parkLabel: "#4F7F2E",
  water: "#9CD8F0",
  minorRoad: "#FFFFFF",
  minorCasing: "#E2E1D9",
  majorRoad: "#FDF1D6",
  majorCasing: "#EBDDBE",
  highway: "#F9D57A",
  highwayCasing: "#E7BE5A",
  label: "#6B6B6B",
};

type Kind = "highway" | "major" | "minor";
// OpenMapTiles transportation classes.
const ROAD_KIND: Record<string, Kind> = {
  motorway: "highway",
  trunk: "highway",
  primary: "major",
  secondary: "major",
  tertiary: "minor",
  minor: "minor",
};
// Road width in pt at zoom 16; halves per zoom level out, with a floor so streets never vanish.
const ROAD_WIDTH_Z16: Record<Kind, number> = {
  highway: 9,
  major: 7,
  minor: 4.6,
};
const MIN_WIDTH: Record<Kind, number> = { highway: 2.6, major: 2, minor: 1.1 };
const CASING_PT = 0.8;
const LABEL_PT = 7.5;
const LABEL_CHAR_PT = 4.1;
const LABEL_KINDS: Kind[] = ["highway", "major", "minor"];
const MAX_ROAD_LABELS = 6;
const PARK_LABEL_MIN_AREA = 600; // pt²
const MAX_PARK_LABELS = 2;

type Pt = [number, number];
type Way = { tags: Record<string, string>; pts: Pt[] };
function mapsIn(json: unknown): MapSpec[] {
  if (Array.isArray(json)) return json.flatMap(mapsIn);
  if (typeof json !== "object" || json === null) return [];
  if ("threads" in json) return mapsIn(json.threads);
  if ("beats" in json) return mapsIn(json.beats);
  if ("props" in json) return mapsIn(json.props);
  if ("map" in json) return [json.map as MapSpec];
  return "center" in json && "zoom" in json ? [json as MapSpec] : [];
}

function validate(map: MapSpec) {
  const [lat, lng] = map.center;
  if (!Number.isInteger(map.zoom) || map.zoom < 12 || map.zoom > 18)
    throw new Error(
      `zoom must be a whole number from 12 to 18 (street level), got ${map.zoom}`,
    );
  if (!Number.isFinite(lat) || !Number.isFinite(lng))
    throw new Error(
      `center must be [lat, lng], got ${JSON.stringify(map.center)}`,
    );
}

function projector(map: MapSpec) {
  const centre = worldPoint(map.center[0], map.center[1], map.zoom);
  return (lat: number, lng: number): Pt => {
    const p = worldPoint(lat, lng, map.zoom);
    return [MAP_W / 2 + p.x - centre.x, MAP_H / 2 + p.y - centre.y];
  };
}

function inverse(map: MapSpec, x: number, y: number) {
  const world = 256 * 2 ** map.zoom;
  const centre = worldPoint(map.center[0], map.center[1], map.zoom);
  const wx = centre.x + x - MAP_W / 2;
  const wy = centre.y + y - MAP_H / 2;
  const lng = (wx / world) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * wy) / world;
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return { lat, lng };
}

function tileOf(lat: number, lng: number, z: number) {
  const n = 2 ** z;
  const rad = (lat * Math.PI) / 180;
  return {
    x: Math.floor(((lng + 180) / 360) * n),
    y: Math.floor(
      ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
    ),
  };
}

/** OpenMapTiles feature -> the OSM-style tags the drawing code reads; undefined for features we don't draw. */
function tagsOf(
  layer: string,
  props: Record<string, unknown>,
): Record<string, string> | undefined {
  const cls = String(props.class ?? "");
  const name = typeof props.name === "string" ? props.name : undefined;
  if (layer === "transportation" && ROAD_KIND[cls]) return { highway: cls };
  if (layer === "transportation_name" && ROAD_KIND[cls] && name)
    return { highway: cls, name, label: "1" };
  if (layer === "park") return { leisure: "park", ...(name ? { name } : {}) };
  if (layer === "landcover" && (cls === "grass" || cls === "wood"))
    return { landuse: "grass" };
  if (layer === "water") return { natural: "water" };
  return undefined;
}

async function loadWays(map: MapSpec): Promise<Way[]> {
  const tilejson = (await (
    await fetch(TILEJSON_URL, { headers: { "User-Agent": USER_AGENT } })
  ).json()) as { tiles: string[] };
  const z = Math.min(TILE_MAX_ZOOM, map.zoom);
  const nw = inverse(map, -BLEED_PT, -BLEED_PT);
  const se = inverse(map, MAP_W + BLEED_PT, MAP_H + BLEED_PT);
  const a = tileOf(nw.lat, nw.lng, z);
  const b = tileOf(se.lat, se.lng, z);
  const project = projector(map);
  const ways: Way[] = [];
  for (let x = a.x; x <= b.x; x++)
    for (let y = a.y; y <= b.y; y++) {
      const url = tilejson.tiles[0]
        .replace("{z}", String(z))
        .replace("{x}", String(x))
        .replace("{y}", String(y));
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      const tile = new VectorTile(
        new PbfReader(new Uint8Array(await res.arrayBuffer())),
      );
      for (const layerName of Object.keys(tile.layers)) {
        const layer = tile.layers[layerName];
        for (let i = 0; i < layer.length; i++) {
          const f = layer.feature(i);
          const tags = tagsOf(layerName, f.properties);
          if (!tags) continue;
          for (const ring of f.loadGeometry()) {
            const pts = ring.map((p): Pt => {
              const wx = (x + p.x / f.extent) / 2 ** z;
              const wy = (y + p.y / f.extent) / 2 ** z;
              const lat =
                (180 / Math.PI) * Math.atan(Math.sinh(Math.PI * (1 - 2 * wy)));
              return project(lat, wx * 360 - 180);
            });
            ways.push({ tags, pts });
          }
        }
      }
    }
  return ways;
}

const d = (pts: Pt[], close = false) =>
  `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}${close ? "Z" : ""}`;

const isGreen = (t: Record<string, string>) =>
  /^(park|garden|pitch|playground|golf_course)$/.test(t.leisure ?? "") ||
  /^(grass|recreation_ground|cemetery|forest|meadow)$/.test(t.landuse ?? "") ||
  t.natural === "wood";

const roadWidth = (kind: Kind, zoom: number) =>
  Math.max(MIN_WIDTH[kind], ROAD_WIDTH_Z16[kind] / 2 ** (16 - zoom));

function length(pts: Pt[]) {
  let s = 0;
  for (let i = 1; i < pts.length; i++)
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}

function visible([x, y]: Pt) {
  return x > 6 && x < MAP_W - 6 && y > 6 && y < MAP_H - 6;
}

/** The longest stretch of a road that stays inside the card, oriented to read left to right. */
/** The longest fairly straight stretch of a road inside the card, oriented to read left to right (top to bottom when vertical). */
function labelRun(pts: Pt[]): Pt[] {
  let best: Pt[] = [];
  let run: Pt[] = [];
  for (const p of pts) {
    if (visible(p)) run.push(p);
    else run = [];
    if (length(run) > length(best) && straight(run)) best = [...run];
  }
  if (best.length < 2) return best;
  const [dx, dy] = [
    best[best.length - 1][0] - best[0][0],
    best[best.length - 1][1] - best[0][1],
  ];
  const backwards = Math.abs(dx) >= Math.abs(dy) ? dx < 0 : dy < 0;
  return backwards ? best.reverse() : best;
}

// A label only follows a run whose ends are at least this share of its length apart (no hairpins).
const MIN_STRAIGHTNESS = 0.9;
function straight(run: Pt[]) {
  const a = run[0];
  const b = run[run.length - 1];
  return Math.hypot(b[0] - a[0], b[1] - a[1]) >= MIN_STRAIGHTNESS * length(run);
}

const same = (a: Pt, b: Pt) =>
  Math.abs(a[0] - b[0]) < 0.05 && Math.abs(a[1] - b[1]) < 0.05;

/** OSM splits a street into a way per block; join a name's ways end to end so its label has room. */
function chainsByName(roads: (Way & { kind: Kind })[]) {
  const out: [string, { kind: Kind; pts: Pt[] }][] = [];
  const byName = new Map<string, (Way & { kind: Kind })[]>();
  for (const r of roads)
    if (r.tags.name)
      byName.set(r.tags.name, [...(byName.get(r.tags.name) ?? []), r]);
  for (const [name, ways] of byName) {
    const left = ways.map((w) => w.pts);
    while (left.length) {
      let chain = left.shift() as Pt[];
      for (let grown = true; grown; ) {
        grown = false;
        for (let i = 0; i < left.length; i++) {
          const w = left[i];
          const head = chain[0];
          const tail = chain[chain.length - 1];
          if (same(tail, w[0])) chain = [...chain, ...w.slice(1)];
          else if (same(tail, w[w.length - 1]))
            chain = [...chain, ...[...w].reverse().slice(1)];
          else if (same(head, w[w.length - 1]))
            chain = [...w, ...chain.slice(1)];
          else if (same(head, w[0]))
            chain = [...[...w].reverse(), ...chain.slice(1)];
          else continue;
          left.splice(i, 1);
          grown = true;
          break;
        }
      }
      out.push([name, { kind: ways[0].kind, pts: chain }]);
    }
  }
  return out;
}

type Box = [number, number, number, number];
const LABEL_PAD_PT = 3;

const overlaps = (a: Box, b: Box) =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** Bounding box of the middle `span` pt of a polyline, where a centred textPath label sits. */
function midBox(pts: Pt[], span: number): Box {
  const total = length(pts);
  const from = (total - span) / 2;
  const to = from + span;
  const xs: number[] = [];
  const ys: number[] = [];
  let walked = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const at = walked + seg * t;
      if (at >= from && at <= to) {
        xs.push(a[0] + (b[0] - a[0]) * t);
        ys.push(a[1] + (b[1] - a[1]) * t);
      }
    }
    walked += seg;
  }
  const h = LABEL_PT / 2 + LABEL_PAD_PT;
  return [
    Math.min(...xs) - h,
    Math.min(...ys) - h,
    Math.max(...xs) + h,
    Math.max(...ys) + h,
  ];
}

function area(pts: Pt[]) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++)
    a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
  return Math.abs(a / 2);
}

function centroid(pts: Pt[]): Pt {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [
    (Math.min(...xs) + Math.max(...xs)) / 2,
    (Math.min(...ys) + Math.max(...ys)) / 2,
  ];
}

function svgFor(map: MapSpec, ways: Way[]) {
  const green = ways.filter((w) => isGreen(w.tags) && w.pts.length > 2);
  const water = ways.filter(
    (w) => w.tags.natural === "water" && w.pts.length > 2,
  );
  const asRoad = (w: Way) => ({
    ...w,
    kind: ROAD_KIND[w.tags.highway] as Kind,
  });
  const roads = ways
    .filter(
      (w) =>
        ROAD_KIND[w.tags.highway ?? ""] && !w.tags.label && w.pts.length > 1,
    )
    .map(asRoad);
  const roadNames = ways
    .filter((w) => w.tags.label && w.pts.length > 1)
    .map(asRoad);
  const order: Kind[] = ["minor", "major", "highway"];
  const stroke = (kind: Kind, casing: boolean) => {
    const fill = { highway: C.highway, major: C.majorRoad, minor: C.minorRoad }[
      kind
    ];
    const edge = {
      highway: C.highwayCasing,
      major: C.majorCasing,
      minor: C.minorCasing,
    }[kind];
    const w = roadWidth(kind, map.zoom) + (casing ? CASING_PT * 2 : 0);
    return `fill="none" stroke="${casing ? edge : fill}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"`;
  };

  const labels: string[] = [];
  const defs: string[] = [];
  const taken: Box[] = [];
  for (const park of green
    .filter((w) => w.tags.name && area(w.pts) > PARK_LABEL_MIN_AREA)
    .sort((a, b) => area(b.pts) - area(a.pts))
    .slice(0, MAX_PARK_LABELS)) {
    const [x, y] = centroid(park.pts);
    if (!visible([x, y])) continue;
    const w = (park.tags.name.length * LABEL_CHAR_PT) / 2 + LABEL_PAD_PT;
    taken.push([x - w, y - LABEL_PT, x + w, y + LABEL_PT]);
    labels.push(
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family='${FONT}' font-size="${LABEL_PT}" font-weight="600" fill="${C.parkLabel}" stroke="${C.park}" stroke-width="1.6" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${escapeXml(park.tags.name)}</text>`,
    );
  }

  const parkLabels = taken.length;
  const named = new Map<string, { kind: Kind; run: Pt[] }>();
  for (const [name, chain] of chainsByName(roadNames)) {
    const run = labelRun(chain.pts);
    const prev = named.get(name);
    if (!prev || length(run) > length(prev.run))
      named.set(name, { kind: chain.kind, run });
  }
  const candidates = [...named.entries()]
    .filter(([name, { run }]) => length(run) > name.length * LABEL_CHAR_PT + 12)
    .sort(
      (a, b) =>
        LABEL_KINDS.indexOf(a[1].kind) - LABEL_KINDS.indexOf(b[1].kind) ||
        length(b[1].run) - length(a[1].run),
    );
  candidates.forEach(([name, { run }], i) => {
    if (taken.length - parkLabels >= MAX_ROAD_LABELS) return;
    const box = midBox(run, name.length * LABEL_CHAR_PT);
    if (taken.some((t) => overlaps(t, box))) return;
    taken.push(box);
    defs.push(`<path id="r${i}" d="${d(run)}"/>`);
    labels.push(
      `<text font-family='${FONT}' font-size="${LABEL_PT}" font-weight="500" fill="${C.label}" stroke="#fff" stroke-width="2" stroke-linejoin="round" paint-order="stroke" dominant-baseline="central"><textPath href="#r${i}" startOffset="50%" text-anchor="middle">${escapeXml(name)}</textPath></text>`,
    );
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}">
<defs>${defs.join("")}</defs>
<rect width="${MAP_W}" height="${MAP_H}" fill="${C.land}"/>
${green.map((w) => `<path d="${d(w.pts, true)}" fill="${C.park}"/>`).join("\n")}
${water.map((w) => `<path d="${d(w.pts, true)}" fill="${C.water}"/>`).join("\n")}
${order.flatMap((k) => roads.filter((r) => r.kind === k).map((r) => `<path d="${d(r.pts)}" ${stroke(k, true)}/>`)).join("\n")}
${order.flatMap((k) => roads.filter((r) => r.kind === k).map((r) => `<path d="${d(r.pts)}" ${stroke(k, false)}/>`)).join("\n")}
${labels.join("\n")}
</svg>
`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function bake(map: MapSpec, force: boolean) {
  validate(map);
  const out = join(PUBLIC_DIR, mapImagePath(map));
  if (existsSync(out) && !force) return console.log(`kept   ${out}`);
  const ways = await loadWays(map);
  if (!ways.some((w) => ROAD_KIND[w.tags.highway ?? ""]))
    throw new Error(`no roads found around ${map.center}; check the centre`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, svgFor(map, ways));
  console.log(`baked  ${out}`);
}

const [source, ...flags] = process.argv.slice(2);
if (!source) {
  console.error("usage: prebake:map '<json | file>' [--force]");
  process.exit(1);
}
const json: unknown = JSON.parse(
  /^\s*[[{]/.test(source) ? source : readFileSync(source, "utf8"),
);
const maps = mapsIn(json);
if (maps.length === 0) throw new Error("no map found in the input");
for (const map of maps) await bake(map, flags.includes("--force"));
