"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createStore } from "@/lib/store";
import { CupIcon, GearIcon, PlayIcon, StopIcon } from "./icons";

interface CappuccinoState {
  /** How long the Mac stays awake, in seconds. Null while off, Infinity with no end. */
  length: number | null;
  /** When the time runs out. Null until the page is running, or with no end. */
  endsAt: number | null;
  lastLength: number;
  displayOn: boolean;
}

export const cappuccino = createStore<CappuccinoState>({
  length: 8100,
  endsAt: null,
  lastLength: 8100,
  displayOn: true,
});

const hour = 3600;
const choices = [hour / 4, hour / 2, hour, 2 * hour, 3 * hour, 4 * hour, 8 * hour];

function start(length: number) {
  cappuccino.set({ length, lastLength: length, endsAt: length === Infinity ? null : Date.now() + length * 1000 });
}

function stop() {
  cappuccino.set({ length: null, endsAt: null });
}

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

// How full the cup is for an amount of time. Curved, so 15 minutes is still
// easy to see next to 8 hours.
const most = 8 * hour;
const levelOf = (seconds: number) => Math.sqrt(Math.min(1, Math.max(0, seconds / most)));

/** The time for a level, in steps of 5 minutes, or 15 above two hours. */
function timeOf(level: number) {
  const seconds = Math.min(1, Math.max(0, level)) ** 2 * most;
  const step = seconds > 2 * hour ? 900 : 300;
  return Math.max(300, Math.round(seconds / step) * step);
}

/** Seconds left, counted down while there is an end. */
function useRemaining() {
  const { length, endsAt } = cappuccino.use();
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      if (Date.now() >= endsAt) stop();
      else setNow(Date.now());
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  if (length === null || endsAt === null) return length;
  return Math.min(length, Math.max(0, (endsAt - now) / 1000));
}

// The cup is drawn 196 by 150, with the glass 118 by 132 at its left.
const cup = { width: 196, height: 150, left: 27.4, glass: 117.6, floor: 132 };

function Drink({ level }: { level: number }) {
  const height = Math.max(0.05, level) * cup.floor * 0.86;
  const foam = Math.min(26, 6 + height * 0.2);
  const milk = Math.max(0, height - foam) * 0.42;
  const top = cup.floor - height - 6;
  const swell = Math.min(3, foam * 0.25);
  // A gentle wave along the top of the foam.
  const wave = Array.from({ length: 50 }, (_, index) => {
    const x = index / 49;
    const y = top + swell - swell * Math.sin(x * 3 * Math.PI + 0.4);
    return `${(cup.left + x * cup.glass).toFixed(1)} ${y.toFixed(1)}`;
  }).join("L");

  return (
    <>
      <path className="cup-foam" d={`M${wave}V${top + foam + 0.5}H${cup.left}Z`} />
      <rect className="cup-milk" x={cup.left} y={top + foam} width={cup.glass} height={milk + 0.5} />
      <rect className="cup-coffee" x={cup.left} y={top + foam + milk} width={cup.glass} height={cup.floor - top - foam - milk} />
    </>
  );
}

function Cup({
  remaining,
  pouring,
  onPour,
}: {
  remaining: number | null;
  pouring: number | null;
  onPour: (seconds: number | null) => void;
}) {
  const from = useRef<number | null>(null);
  const seconds = pouring ?? remaining;

  function pour(event: PointerEvent<SVGSVGElement>) {
    if (from.current === null || (pouring === null && Math.abs(event.clientY - from.current) < 2)) return;
    const box = event.currentTarget.getBoundingClientRect();
    onPour(timeOf((0.84 - (event.clientY - box.top) / box.height) / 0.64));
  }

  return (
    <svg
      className="cup"
      width={cup.width}
      height={cup.height}
      viewBox={`0 0 ${cup.width} ${cup.height}`}
      role="slider"
      tabIndex={0}
      aria-label="Time left"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={480}
      aria-valuenow={Math.round(Math.min(most, seconds ?? 0) / 60)}
      aria-valuetext={seconds === null ? "Off" : seconds === Infinity ? "Until you stop it" : shortTime(seconds)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        from.current = event.clientY;
      }}
      onPointerMove={pour}
      onLostPointerCapture={() => {
        from.current = null;
        if (pouring !== null) start(pouring);
        onPour(null);
      }}
      onKeyDown={(event) => {
        const by = { ArrowUp: 900, ArrowRight: 900, ArrowDown: -900, ArrowLeft: -900 }[event.key];
        if (!by) return;
        event.preventDefault();
        const current = remaining === null || remaining === Infinity ? 0 : remaining;
        start(Math.min(most, Math.max(900, Math.round((current + by) / 60) * 60)));
      }}
    >
      <defs>
        <clipPath id="cup-inside">
          <path d="M33.4 14a8 8 0 0 1 8-8h89.6a8 8 0 0 1 8 8v67.65a44.35 44.35 0 0 1-44.35 44.35h-16.9a44.35 44.35 0 0 1-44.35-44.35Z" />
        </clipPath>
      </defs>
      <rect className="cup-saucer" x="7.8" y="142" width="156.8" height="6" rx="3" />
      <path className="cup-handle" d="M146 24C185.2 20 185.2 84 146 84" />
      <path className="cup-glass" d={bowl} />
      <g className="cup-drink" clipPath="url(#cup-inside)" data-active={seconds !== null || undefined}>
        <Drink level={seconds === null ? 0 : levelOf(seconds)} />
      </g>
      <path className="cup-edge" d={bowl} />
      <rect className="cup-shine" x="42.9" y="21" width="5" height="53" rx="2.5" />
    </svg>
  );
}

const bowl =
  "M27.4 8a8 8 0 0 1 8-8h101.6a8 8 0 0 1 8 8v74.6a49.4 49.4 0 0 1-49.4 49.4h-18.8a49.4 49.4 0 0 1-49.4-49.4Z";

export function CappuccinoPanel() {
  const { length, endsAt, lastLength, displayOn } = cappuccino.use();
  const remaining = useRemaining();
  /** The time being poured, while dragging. */
  const [pouring, setPouring] = useState<number | null>(null);

  let label = "Your Mac can sleep";
  if (pouring !== null) label = `Until ${clock(Date.now() + pouring * 1000)}`;
  else if (endsAt !== null) label = `Awake until ${clock(endsAt)}`;
  else if (length === Infinity) label = "Awake until you stop it";

  let title = "Off";
  if (pouring !== null) title = shortTime(pouring);
  else if (remaining === Infinity) title = "Awake";
  else if (remaining !== null) title = remaining < 600 ? exactTime(remaining) : shortTime(remaining);

  return (
    <div className="mac-panel cappuccino">
      <div className="cappuccino-header">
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
      <Cup remaining={remaining} pouring={pouring} onPour={setPouring} />
      <div className="cappuccino-choices" role="group" aria-label="Stay awake for">
        {choices.map((choice) => (
          <button key={choice} type="button" onClick={() => start(choice)}>
            {shortTime(choice)}
          </button>
        ))}
        <button type="button" aria-label="Until you stop it" aria-pressed={length === Infinity} onClick={() => start(Infinity)}>
          ∞
        </button>
      </div>
      <button
        type="button"
        className="mac-switch"
        role="switch"
        aria-checked={displayOn}
        onClick={() => cappuccino.set({ displayOn: !displayOn })}
      >
        Keep the display on
        <i aria-hidden="true" />
      </button>
    </div>
  );
}

/** Cappuccino's menu bar icon. The cup empties as time runs out. */
export function CappuccinoIcon() {
  const { length, endsAt } = cappuccino.use();
  const remaining = useRemaining();

  // The page arrives with time already poured, and starts counting here.
  useEffect(() => {
    if (length !== null && length !== Infinity && endsAt === null) start(length);
  }, [length, endsAt]);

  return (
    <>
      <CupIcon level={remaining === null ? null : levelOf(remaining)} />
      {remaining !== null && remaining !== Infinity && (
        <span className="menubar-time">
          {remaining > 5400 ? `${Math.round(remaining / hour)}h` : shortTime(remaining)}
        </span>
      )}
    </>
  );
}
