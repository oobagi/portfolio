"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { GearIcon, PlayIcon, StopIcon } from "./icons";
import "./apps.css";

const hour = 3600;
const choices = [hour / 4, hour / 2, hour, 2 * hour, 3 * hour, 4 * hour, 8 * hour];

/** "2h 15m", "45m" or "30s". */
function shortTime(seconds: number) {
  if (seconds < 60) return `${Math.max(0, Math.ceil(seconds))}s`;
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** "9:09", for the last ten minutes. */
function exactTime(seconds: number) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

const clock = (time: number) => new Date(time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// How full the cup and the bar are. Every choice gets the same width, with
// "until you stop it" last.
const marks = [0, ...choices];

function levelOf(seconds: number) {
  if (seconds === Infinity) return 1;
  const next = Math.max(1, marks.findIndex((mark) => mark >= seconds));
  const share = Math.max(0, seconds - marks[next - 1]) / (marks[next] - marks[next - 1]);
  return (next - 1 + share) / marks.length;
}

/** The time for a level, in steps of 5 minutes, or 15 above two hours. */
function timeOf(level: number) {
  const place = Math.max(0, level * marks.length);
  if (place > choices.length + 0.4) return Infinity;
  const index = Math.min(choices.length - 1, Math.floor(place));
  const seconds = marks[index] + Math.min(1, place - index) * (marks[index + 1] - marks[index]);
  const step = seconds > 2 * hour ? 900 : 300;
  return Math.min(8 * hour, Math.max(step, Math.round(seconds / step) * step));
}

const bowl =
  "M3.92 16H48.08Q50 16 50 18.17C50 35.22 43.28 47 32.72 47H19.28C8.72 47 2 35.22 2 18.17Q2 16 3.92 16Z";

/** The cup from the app's icon. It drains as time runs out, and steams while awake. */
function Cup({ level, active }: { level: number; active: boolean }) {
  return (
    <svg className="cup" width="66" height="58" viewBox="0 0 66 58" data-active={active || undefined} aria-hidden="true">
      <defs>
        <clipPath id="cup-inside">
          <path d={bowl} />
        </clipPath>
      </defs>
      <path
        className="cup-steam"
        d="M17 11C13 8.2 21 6.8 17 4M26 11C22 7 30 5 26 1M35 11C31 8.2 39 6.8 35 4"
      />
      <g clipPath="url(#cup-inside)">
        <path className="cup-glass" d={bowl} />
        <g className="cup-drink" style={{ transform: `translateY(${active ? -6 - 21 * level : 0}px)` }}>
          <rect className="cup-foam" y="47" width="52" height="4.5" />
          <rect className="cup-coffee" y="51" width="52" height="27" />
        </g>
      </g>
      <path className="cup-line" d="M49.52 21.27C65.84 18.17 62.96 35.84 46.64 35.22M4 55H48" />
      <path className="cup-line" d={bowl} />
    </svg>
  );
}

/** Every time in one bar. Click a time, or drag to any time between. */
function PourBar({
  level,
  pouring,
  onPour,
  onStart,
}: {
  level: number;
  pouring: number | null;
  onPour: (seconds: number | null) => void;
  onStart: (seconds: number) => void;
}) {
  const from = useRef<number | null>(null);
  const dragged = useRef(false);

  function pour(event: PointerEvent<HTMLDivElement>) {
    if (from.current === null) return;
    if (!dragged.current) {
      if (Math.abs(event.clientX - from.current) <= 3) return;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const box = event.currentTarget.getBoundingClientRect();
    onPour(timeOf((event.clientX - box.left) / box.width));
  }

  function end() {
    from.current = null;
    onPour(null);
  }

  return (
    <div
      className="pour-bar"
      role="group"
      aria-label="Stay awake for"
      data-pouring={pouring !== null || undefined}
      style={{ "--level": level } as CSSProperties}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        from.current = event.clientX;
        dragged.current = false;
      }}
      onPointerMove={pour}
      onPointerUp={() => {
        if (pouring !== null) onStart(pouring);
        end();
      }}
      onPointerCancel={end}
      onPointerLeave={() => {
        if (!dragged.current) from.current = null;
      }}
    >
      {[...choices, Infinity].map((choice) => (
        <button
          key={choice}
          type="button"
          aria-label={choice === Infinity ? "Until you stop it" : undefined}
          onClick={(event) => {
            // Letting go of a drag over a time isn't a click on it.
            if (dragged.current && event.detail > 0) return;
            onStart(choice);
          }}
        >
          {choice === Infinity ? "∞" : shortTime(choice)}
        </button>
      ))}
    </div>
  );
}

export function CappuccinoPanel() {
  /** Seconds to stay awake. Null while off, Infinity with no end. */
  const [length, setLength] = useState<number | null>(8100);
  const [lastLength, setLastLength] = useState(8100);
  /** Null until the page is running, or with no end. */
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [displayOn, setDisplayOn] = useState(true);
  /** The time being poured, while dragging. */
  const [pouring, setPouring] = useState<number | null>(null);

  function start(seconds: number) {
    setLength(seconds);
    setLastLength(seconds);
    setNow(Date.now());
    setEndsAt(seconds === Infinity ? null : Date.now() + seconds * 1000);
  }

  function stop() {
    setLength(null);
    setEndsAt(null);
  }

  // The page arrives with time already poured, and starts counting here.
  useEffect(() => start(8100), []);

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => {
      if (Date.now() >= endsAt) stop();
      else setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const remaining =
    length === null || endsAt === null ? length : Math.min(length, Math.max(0, (endsAt - now) / 1000));

  const shown = pouring ?? remaining;
  const level = shown === null ? 0 : levelOf(shown);

  let label = "Until";
  if (shown === null) label = "Your Mac can sleep";
  else if (shown === Infinity) label = "Until you stop it";
  else if (pouring !== null) label = `Until ${clock(Date.now() + pouring * 1000)}`;
  else if (endsAt !== null) label = `Until ${clock(endsAt)}`;

  let title = "Off";
  if (shown === Infinity) title = "Awake";
  else if (pouring !== null) title = shortTime(pouring);
  else if (remaining !== null) title = remaining < 600 ? exactTime(remaining) : shortTime(remaining);

  return (
    <div className="mac-panel cappuccino">
      <div className="cappuccino-header">
        <Cup level={level} active={shown !== null} />
        <div className="mac-heading">
          <span>{label}</span>
          <strong>{title}</strong>
        </div>
        <button
          type="button"
          className="mac-button"
          aria-label={length === null ? "Start" : "Stop"}
          onClick={() => (length === null ? start(lastLength) : stop())}
        >
          {length === null ? <PlayIcon /> : <StopIcon width={12} height={12} />}
        </button>
        <GearIcon className="mac-gear" />
      </div>
      <PourBar level={level} pouring={pouring} onPour={setPouring} onStart={start} />
      <button
        type="button"
        className="mac-switch"
        role="switch"
        aria-checked={displayOn}
        onClick={() => setDisplayOn(!displayOn)}
      >
        Keep the display on
        <i aria-hidden="true" />
      </button>
    </div>
  );
}
