/**
 * The macro shot.
 *
 * One message at a time, blown up past the edges of the frame — a camera
 * crawling down a thread that's eight times its natural size. At 550px wide
 * (the only size this will ever be seen at) the type is still 35px, and the
 * bubble reads as a shape first, a sentence second.
 *
 * Everything is static inside the column. The only motion is the camera.
 */

const ZINC = "#101014";
const WHITE = "#f7f7f8";
const LINE = 30;
const PAD_Y = 10;
const GAP = 72;

export const S = 5.6;
export const PILL_H = (PAD_Y * 2 + LINE) * S;
export const STRIDE = PILL_H + GAP * S;

const DROPLET =
  "M18.866 0C18.808 0 18.759.039 18.713.075C13.505 4.146 10.831 6.106 7.403 5.993C7.238 5.988 7.16 5.792 7.269 5.668C9.484 3.157 10.216 1.885 10 .942C9.853-.057 7.943-2.582 6.67-4C6.636-4.037 6.601-4.071 6.562-4.102C2.555-7.404 0-12.403 0-18L18.866-18Z";

function Tail() {
  return (
    <svg
      width={20 * S}
      height={24 * S}
      viewBox="0 -18 20 24"
      aria-hidden
      style={{ position: "absolute", bottom: -6 * S, left: 2 * S }}
    >
      <path d={DROPLET} fill={ZINC} />
    </svg>
  );
}

export function MacroThread({
  items,
  active,
  blur,
}: {
  items: string[];
  /** Float index of the message the camera is parked on. */
  active: number;
  /** Camera motion blur, px. */
  blur: number;
}) {
  // Flex centres the whole column, so index 0 only sits at the centre once
  // the column is pushed up by the middle row.
  const centre = (items.length - 1) / 2;
  const offset = (active - centre) * STRIDE;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
      }}
    >
      <div
        style={{
          transform: `translateY(${offset}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {items.map((text, i) => (
          <div
            key={i}
            style={{
              height: STRIDE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                background: ZINC,
                color: WHITE,
                padding: `${PAD_Y * S}px ${22 * S}px`,
                borderRadius: 24 * S,
                fontFamily:
                  '"SF Pro Text", "SF Pro Display", -apple-system, system-ui, sans-serif',
                fontSize: 20 * S,
                fontWeight: 500,
                lineHeight: `${LINE * S}px`,
                letterSpacing: "-0.022em",
                whiteSpace: "pre",
                // One specular edge, so the slab reads as glass rather than fill.
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.10), 0 40px 120px -40px rgba(0,0,0,0.9)",
              }}
            >
              {text}
              <Tail />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
