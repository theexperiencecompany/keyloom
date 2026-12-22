import { Img, staticFile, useVideoConfig } from "remotion";

/** Where an icon sits on its ring. Angles are degrees clockwise from 3 o'clock; sizes are fractions of the frame's width. */
interface Seat {
  ring: 0 | 1;
  angle: number;
  size: number;
  tilt: number;
}

// Fractions of the frame's width. The phone hides the middle, so seats stay near 3 and 9 o'clock.
const RING_RADII = [0.405, 0.535] as const;
const SEATS: Seat[] = [
  { ring: 0, angle: 200, size: 0.125, tilt: -10 },
  { ring: 0, angle: -17, size: 0.115, tilt: 9 },
  { ring: 1, angle: 222, size: 0.095, tilt: 8 },
  { ring: 1, angle: -43, size: 0.105, tilt: -7 },
  { ring: 0, angle: 165, size: 0.095, tilt: 7 },
  { ring: 0, angle: 18, size: 0.125, tilt: -9 },
  { ring: 1, angle: 142, size: 0.115, tilt: -6 },
  { ring: 1, angle: 41, size: 0.095, tilt: 10 },
];

/** The rings' centre, below the phone's top edge. */
const CENTER_BELOW_TOP = 0.36;

/** The most icons an ad can show. */
export const MAX_ORBIT_ICONS = SEATS.length;

/** App icons circling the phone like moons, on two faint rings over a soft glow. Paint it behind the phone. */
export function Orbit({
  icons,
  phoneTop,
  phoneWidth,
  accent,
}: {
  /** File names under public/phone-ad/icons/. */
  icons: string[];
  /** Where the phone starts and how wide it is: the rings only show beside it. */
  phoneTop: number;
  phoneWidth: number;
  accent: string;
}) {
  const { width, height } = useVideoConfig();
  const centerY = phoneTop + width * CENTER_BELOW_TOP;
  const glow = width * 0.62;
  const edge = (width - phoneWidth) / 2;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle ${glow}px at 50% ${centerY}px, ${accent}38 0%, ${accent}1f 45%, ${accent}00 100%)`,
        }}
      />
      <svg
        width={width}
        height={height}
        style={{
          position: "absolute",
          inset: 0,
          maskImage: `linear-gradient(90deg, #000 ${edge * 0.7}px, transparent ${edge}px, transparent ${width - edge}px, #000 ${width - edge * 0.7}px), linear-gradient(180deg, transparent ${phoneTop - width * 0.08}px, #000 ${phoneTop + width * 0.06}px)`,
          maskComposite: "intersect",
        }}
        aria-hidden
      >
        {RING_RADII.map((radius) => (
          <circle
            key={radius}
            cx={width / 2}
            cy={centerY}
            r={radius * width}
            fill="none"
            stroke={accent}
            strokeOpacity={0.55}
            strokeWidth={2}
          />
        ))}
      </svg>
      {icons.slice(0, MAX_ORBIT_ICONS).map((icon, i) => {
        const seat = SEATS[i];
        const radians = (seat.angle * Math.PI) / 180;
        const radius = RING_RADII[seat.ring] * width;
        const size = seat.size * width;
        return (
          <Img
            key={icon}
            src={staticFile(`phone-ad/icons/${icon}`)}
            style={{
              position: "absolute",
              left: width / 2 + Math.cos(radians) * radius - size / 2,
              top: centerY + Math.sin(radians) * radius - size / 2,
              width: size,
              height: size,
              objectFit: "contain",
              transform: `rotate(${seat.tilt}deg)`,
              filter: "drop-shadow(0 10px 16px rgba(10,40,70,0.2))",
            }}
          />
        );
      })}
    </div>
  );
}
