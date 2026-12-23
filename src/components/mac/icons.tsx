import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function SpeakerIcon({ muted, ...props }: IconProps & { muted?: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M3 9.6v4.8c0 .7.5 1.2 1.2 1.2h2.9l4.4 3.7c.7.6 1.7.1 1.7-.8V5.5c0-.9-1-1.4-1.7-.8L7.1 8.4H4.2C3.5 8.4 3 8.9 3 9.6Z"
        fill="currentColor"
      />
      {muted ? (
        <path d="m17 9.5 5 5m0-5-5 5" {...line} strokeWidth="2" />
      ) : (
        <path d="M16.4 9.2a4 4 0 0 1 0 5.6M19 6.6a7.7 7.7 0 0 1 0 10.8" {...line} strokeWidth="2" />
      )}
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  const teeth = Array.from({ length: 8 }, (_, index) => (
    <path key={index} d="M12 2.6v2.6" transform={`rotate(${index * 45} 12 12)`} />
  ));
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" {...line} strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="6.6" />
      <circle cx="12" cy="12" r="2.2" />
      {teeth}
    </svg>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" {...line} strokeWidth="2" {...props}>
      <path d="M7.5 2 3.5 6l4 4" />
    </svg>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true" {...props}>
      <rect width="9" height="9" rx="1.8" fill="currentColor" />
    </svg>
  );
}

export function WarningIcon(props: IconProps) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M10 3.2a2.3 2.3 0 0 1 4 0l8.3 14.6a2.3 2.3 0 0 1-2 3.4H3.7a2.3 2.3 0 0 1-2-3.4ZM12 8c-.8 0-1.4.7-1.3 1.5l.4 4.2a.9.9 0 0 0 1.8 0l.4-4.2C13.4 8.7 12.8 8 12 8Zm0 7.8a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"
      />
    </svg>
  );
}

/** Mixy's menu bar icon: one wave with two peaks, forming the M. */
export function MixyIcon(props: IconProps) {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true" {...line} strokeWidth="2.6" {...props}>
      <path d="M1.5 12H2.7C4.8 12 4.4 3 6.5 3 8.9 3 8.6 15 11 15 13.4 15 13.1 3 15.5 3 17.6 3 17.2 12 19.3 12H20.5" />
    </svg>
  );
}

/** Cappuccino's menu bar icon, filled to a level from 0 to 1. Null draws an empty cup. */
export function CupIcon({ level }: { level: number | null }) {
  const cup = "M3.5 3h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z";
  const height = 1.8 + 9.4 * (level ?? 0);
  return (
    <svg width="21" height="18" viewBox="0 0 21 18" aria-hidden="true" {...line} strokeWidth="1.7">
      <clipPath id="cup-icon">
        <path d={cup} />
      </clipPath>
      {level !== null && (
        <rect x="3" y={14 - height} width="13" height={height} fill="currentColor" stroke="none" clipPath="url(#cup-icon)" />
      )}
      <path d={cup} />
      <path d="M15.5 4.8c5.1-.6 4.7 5.6-.3 5.4M3 16.4h13" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true" {...props}>
      <path d="M3 2.3v10.4c0 .8.9 1.3 1.6.9l8.6-5.2c.7-.4.7-1.4 0-1.8L4.6 1.4C3.9 1 3 1.5 3 2.3Z" fill="currentColor" />
    </svg>
  );
}

const glyphs = {
  music: <path d="M9.5 17.5V6.3L18 4.5v11.2M9.5 17.5a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Zm8.5-1.8a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z" />,
  meeting: <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h7A1.5 1.5 0 0 1 14 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 15.5ZM14 11l6-3.2v8.4L14 13" />,
  browser: <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-8 8h16M12 4c2.2 2.3 3.2 5 3.2 8s-1 5.7-3.2 8c-2.2-2.3-3.2-5-3.2-8s1-5.7 3.2-8Z" />,
  game: <path d="M8 8h8a4.5 4.5 0 0 1 4.3 5.8l-.8 2.5a2 2 0 0 1-3.5.5L14.7 15H9.3L8 16.8a2 2 0 0 1-3.5-.5l-.8-2.5A4.5 4.5 0 0 1 8 8Zm.3 2.5v2.6M7 11.8h2.6m6 0h.1" />,
  podcast: <path d="M12 4.5a3 3 0 0 0-3 3v3.5a3 3 0 0 0 6 0V7.5a3 3 0 0 0-3-3ZM6 11a6 6 0 0 0 12 0m-6 6v3" />,
  code: <path d="m9 7.5-4.5 4.5L9 16.5m6-9 4.5 4.5-4.5 4.5" />,
  chat: <path d="M12 5c-4.7 0-8 2.9-8 6.5 0 2 1 3.7 2.6 4.9L6 19.5l3.7-1.8c.7.2 1.5.3 2.3.3 4.7 0 8-2.9 8-6.5S16.7 5 12 5Z" />,
  terminal: <path d="m5.5 7.5 4.5 4.5-4.5 4.5m7 0h6" />,
  box: <path d="m12 4 7.5 4v8L12 20l-7.5-4V8Zm0 0v0m-7.5 4 7.5 4 7.5-4M12 12v8" />,
  phone: <path d="M9 3.5h6A1.5 1.5 0 0 1 16.5 5v14a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19V5A1.5 1.5 0 0 1 9 3.5Zm2 14.5h2" />,
  grid: <path d="M5 5h5v5H5Zm9 0h5v5h-5Zm-9 9h5v5H5Zm9 0h5v5h-5Z" />,
};

export type AppGlyph = keyof typeof glyphs;

/** A made-up app icon, so the demos never show a real person's apps. */
export function AppIcon({ glyph, color, size }: { glyph: AppGlyph; color: string; size: number }) {
  return (
    <svg className="app-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="5.6" fill={color} />
      <g {...line} stroke="#fff" strokeWidth="1.9" transform="translate(2.4 2.4) scale(.8)">
        {glyphs[glyph]}
      </g>
    </svg>
  );
}
