"use client";

/* The filled glyphs these apps draw, which HugeIcons only has in outline. */

export function MicFilledIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <rect x="8" y="1.5" width="8" height="13.5" rx="4" />
      <path
        d="M4.8 11.5a7.2 7.2 0 0 0 14.4 0M12 18.7v3.3M8.5 22h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SmileFilledIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22ZM8.2 7.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7.6 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM7.4 13.6c-.8 0-1.3.8-.9 1.5A6.3 6.3 0 0 0 12 18.4a6.3 6.3 0 0 0 5.5-3.3c.4-.7-.1-1.500-.9-1.500-.4 0-.7.200-.9.500A4.300 4.300 0 0 1 12 16.400a4.300 4.300 0 0 1-3.700-2.300c-.2-.3-.5-.5-.9-.5Z"
      />
    </svg>
  );
}

export function GearFilledIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M10.2 1.5h3.6l.5 2.9 1.5.6 2.4-1.7 2.5 2.5-1.7 2.4.6 1.5 2.9.5v3.6l-2.9.5-.6 1.5 1.7 2.4-2.5 2.5-2.4-1.7-1.5.6-.5 2.9h-3.6l-.5-2.9-1.5-.6-2.4 1.7-2.5-2.5L5 15.8l-.6-1.5-2.9-.5v-3.6l2.9-.5L5 8.2 3.300 5.800l2.500-2.500L8.200 5l1.500-.6ZM12 8.4a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200Z"
      />
    </svg>
  );
}

export function SendFilledIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
    >
      <path d="M1.5 2.106c0-.462.498-.754.901-.528l15.7 7.714a.73.73 0 0 1 .006 1.307L2.501 18.46l-.07.017a.754.754 0 0 1-.931-.733v-4.572c0-1.22.971-2.246 2.213-2.268l6.547-.17c.27-.01.75-.243.75-.797 0-.553-.5-.795-.75-.795l-6.547-.171C2.47 8.95 1.5 7.924 1.5 6.704z" />
    </svg>
  );
}

export function DiscordGiftIcon({ size = 20 }: { size?: number }) {
  // Verbatim Lottie SVG provided by the user — transforms preserved as-is.
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
    >
      <g transform="matrix(0.04,0,0,0.04,0,0)">
        <g transform="matrix(25,0,0,25,300,300)">
          <path
            fill="currentColor"
            d="M-7,10 C-8.105,10 -9,9.105 -9,8 V2.5 C-9,2.224 -8.776,2 -8.5,2 H-1.5 C-1.224,2 -1,2.224 -1,2.5 V9.5 C-1,9.776 -1.224,10 -1.5,10 Z M1,9.5 C1,9.776 1.224,10 1.5,10 H7 C8.105,10 9,9.105 9,8 V2.5 C9,2.224 8.776,2 8.5,2 H1.5 C1.224,2 1,2.224 1,2.5 Z"
          />
        </g>
        <g transform="matrix(25,0,0,25,300,300)">
          <path
            fill="currentColor"
            d="M-10,-2 C-10,-3.105 -9.105,-4 -8,-4 H8 C9.105,-4 10,-3.105 10,-2 V-0.5 C10,-0.224 9.776,0 9.5,0 H-9.5 C-9.776,0 -10,-0.224 -10,-0.5 Z"
          />
        </g>
        <g transform="matrix(25,0,0,25,300,300)">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M7,-6 C7,-7.657 5.657,-9 4,-9 H3.911 C2.494,-9 1.259,-8.036 0.915,-6.661 L0,-3 H4 C5.657,-3 7,-4.343 7,-6 Z"
          />
        </g>
        <g transform="matrix(25,0,0,25,300,300)">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M-7,-6 C-7,-7.657 -5.657,-9 -4,-9 H-3.911 C-2.494,-9 -1.259,-8.036 -0.915,-6.661 L0,-3 H-4 C-5.657,-3 -7,-4.343 -7,-6 Z"
          />
        </g>
      </g>
    </svg>
  );
}
