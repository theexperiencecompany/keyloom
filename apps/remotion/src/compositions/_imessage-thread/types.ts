export type Sender = "gaia" | "user";

export type MapPin = {
  lat: number;
  lng: number;
  /** The place's name, shown under its marker. */
  label: string;
};

/** An Apple Maps share card: a prebaked basemap (see scripts/prebake-imessage-map.ts) with pins dropped at coordinates. */
export type MapSpec = {
  /** [lat, lng] of the map image's centre. */
  center: [number, number];
  /** Whole web-mercator zoom level (14 = neighbourhood, 16 = a few blocks). */
  zoom: number;
  pins: MapPin[];
  title: string;
  /** e.g. "8:15 PM · 1.2 mi". */
  subtitle: string;
};

export type CallStatus = "ringing" | "hold" | "connected" | "ended";

/** One state of a call card. `timerFrom` is the timer reading when the step starts; it then counts up, except on "ended". */
export type CallStep =
  | { status: "ringing"; seconds: number }
  | { status: "hold" | "connected"; seconds: number; timerFrom: number }
  | { status: "ended"; timerFrom: number; seconds?: number };

export type ThreadItem =
  | { id: string; kind: "divider"; at: number; day: string; time: string }
  | {
      id: string;
      kind: "text";
      at: number;
      from: Sender;
      text: string;
      typing?: number;
    }
  | {
      id: string;
      kind: "images";
      at: number;
      from: Sender;
      srcs: string[];
      typing?: number;
      aspect?: number;
      /** When the user taps the photo (press-in + fullscreen expand). */
      tapAt?: number;
      /** tapAt + tap beat hold: fullscreen overlay shows in [tapAt, expandUntil). */
      expandUntil?: number;
      /** Fullscreen slideshow frames (defaults to the tapped photo). */
      cycle?: string[];
      /** Seconds per fullscreen frame. */
      cycleInterval?: number;
    }
  | {
      id: string;
      kind: "link";
      at: number;
      from: Sender;
      url: string;
      title: string;
      domain: string;
      image?: string;
      typing?: number;
      /** When the user taps the card (press-in animation). */
      tapAt?: number;
    }
  | {
      id: string;
      kind: "call";
      at: number;
      from: Sender;
      with: string;
      /** The card's whole timeline, played from `at`. */
      steps: CallStep[];
    }
  | {
      id: string;
      kind: "map";
      at: number;
      from: Sender;
      map: MapSpec;
    }
  /** An iOS notification banner over the thread, visible in [at, until). */
  | {
      id: string;
      kind: "banner";
      at: number;
      until: number;
      sender: string;
      text: string;
      avatar: string;
    }
  | {
      id: string;
      kind: "reaction";
      at: number;
      target: string;
      by: Sender;
      emoji: string;
    };

/** Seconds; `typing` = how long the typing bubble shows before the item lands. */
