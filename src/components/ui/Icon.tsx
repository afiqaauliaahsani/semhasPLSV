import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "home"
  | "arrow-left"
  | "arrow-right"
  | "check"
  | "close"
  | "star"
  | "lock"
  | "play"
  | "book"
  | "help"
  | "refresh"
  | "sparkles"
  | "target"
  | "bulb"
  | "scale"
  | "practice"
  | "volume"
  | "video"
  | "chevron-down"
  | "undo"
  | "info"
  | "trophy"
  | "shield"
  | "clock"
  | "infinity"
  | "run"
  | "food"
  | "game"
  | "music"
  | "bag"
  | "school"
  | "bus"
  | "leaf";

const paths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9 21v-6h6v6" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </>
  ),
  star: (
    <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  play: <path d="m9 6 10 6-10 6Z" />,
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22Z" />
      <path d="M4 5.5V22" />
      <path d="M8 7h8" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 4.4 1.6c-.9.8-1.9 1.2-1.9 2.4" />
      <path d="M12 17h.01" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6.1 9a7 7 0 0 1 11.6-2L20 12" />
      <path d="M4 12l2.3 5a7 7 0 0 0 11.6-2" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2Z" />
      <path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7Z" />
      <path d="m5 14 .7 2.3L8 17l-2.3.7L5 20l-.7-2.3L2 17l2.3-.7Z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.7-1.5 1.6-1.5 2.5h-4c0-.9-.6-1.8-1.5-2.5Z" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="m5 7-3 6h6Z" />
      <path d="m19 7-3 6h6Z" />
      <path d="M8 21h8" />
    </>
  ),
  practice: (
    <>
      <path d="M4 20h16" />
      <path d="m6 16 4-8 4 5 4-7" />
      <path d="M16 6h4v4" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9Z" />
      <path d="M17 9a4 4 0 0 1 0 6" />
      <path d="M19.5 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="13" height="12" rx="2" />
      <path d="m16 10 5-3v10l-5-3Z" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  undo: (
    <>
      <path d="M9 7 4 12l5 5" />
      <path d="M4 12h9a6 6 0 0 1 6 6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v4a4 4 0 0 1-8 0Z" />
      <path d="M8 6H4v1a4 4 0 0 0 4 4" />
      <path d="M16 6h4v1a4 4 0 0 1-4 4" />
      <path d="M12 12v5" />
      <path d="M8 21h8" />
      <path d="M9 17h6v4H9Z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4 6v5c0 4.5 3.2 8.4 8 10 4.8-1.6 8-5.5 8-10V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  infinity: (
    <path d="M18.2 8.5c-2.2 0-3.8 1.6-5.1 3.5-1.3 1.9-2.9 3.5-5.1 3.5a3.5 3.5 0 0 1 0-7c2.2 0 3.8 1.6 5.1 3.5 1.3 1.9 2.9 3.5 5.1 3.5a3.5 3.5 0 0 0 0-7Z" />
  ),
  run: (
    <>
      <circle cx="15" cy="4" r="1.5" />
      <path d="M9 21l2-5 3-2-1-4-3 1-2 3" />
      <path d="M13 10l3 2 3 1" />
      <path d="M5 21l4-4" />
    </>
  ),
  food: (
    <>
      <path d="M5 3v7a2 2 0 0 0 4 0V3" />
      <path d="M7 10v11" />
      <path d="M17 3c-1.7 1.5-2.5 3.5-2.5 5.5S15.3 12 17 12v9" />
      <path d="M17 3v9" />
    </>
  ),
  game: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="4" />
      <path d="M7 10v4" />
      <path d="M5 12h4" />
      <circle cx="16" cy="11" r="1" />
      <circle cx="18" cy="13" r="1" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l10-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="16" cy="16" r="3" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  school: (
    <>
      <path d="m12 4 9 4-9 4-9-4Z" />
      <path d="M6 10v4c0 1.5 2.7 3 6 3s6-1.5 6-3v-4" />
      <path d="M21 8v5" />
    </>
  ),
  bus: (
    <>
      <rect x="4" y="4" width="16" height="13" rx="2" />
      <path d="M4 11h16" />
      <circle cx="8" cy="19" r="1.5" />
      <circle cx="16" cy="19" r="1.5" />
      <path d="M7 7h3" />
      <path d="M14 7h3" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4C10 4 4 8 4 15c0 3 2 5 5 5 6 0 11-6 11-16Z" />
      <path d="M4 20c3-6 8-9 13-11" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export function StarIcon({
  filled = true,
  size = 22,
  className = "",
}: {
  filled?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />
    </svg>
  );
}
