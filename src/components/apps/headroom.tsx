"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { AppIcon, GearIcon, WarningIcon, type AppGlyph } from "./icons";
import "./apps.css";

// Everything here is made up.

type Pressure = "normal" | "warning" | "critical";
type Span = "1H" | "24H";

interface Sample {
  minutesAgo: number;
  swap: number;
  pressure: Pressure;
}

const highGB = 10;
const criticalGB = 20;

const curves: Record<Span, { minutes: number; points: number[] }> = {
  "1H": { minutes: 60, points: [7.2, 7.4, 7.3, 8.8, 9.4, 11.8, 13.6, 14.2, 16.9, 21.4, 22.6, 21.8, 17.2, 14.8, 14.1, 13.4] },
  "24H": { minutes: 1440, points: [3.1, 2.6, 2.2, 2.2, 2.1, 4.4, 8.7, 12.5, 11.2, 9.1, 14.3, 18.8, 23.1, 19.4, 12.2, 9.6, 11.4, 13.4] },
};

function series(span: Span): Sample[] {
  const { minutes, points } = curves[span];
  const count = 120;
  return Array.from({ length: count + 1 }, (_, index) => {
    const at = (index / count) * (points.length - 1);
    const from = Math.min(points.length - 2, Math.floor(at));
    const wobble = index === count ? 0 : Math.sin(index * 2.3) * 0.16 + Math.sin(index * 0.9) * 0.14;
    const swap = points[from] + (points[from + 1] - points[from]) * (at - from) + wobble;
    return {
      minutesAgo: minutes * (1 - index / count),
      swap,
      pressure: swap > criticalGB ? "critical" : swap > 13 ? "warning" : "normal",
    };
  });
}

const apps: { name: string; glyph: AppGlyph; color: string; cpu: number }[] = [
  { name: "Simulators", glyph: "phone", color: "#338ced", cpu: 0.24 },
  { name: "Node", glyph: "terminal", color: "#5fa04e", cpu: 0.17 },
  { name: "Editor", glyph: "code", color: "#9b6bf2", cpu: 0.12 },
  { name: "Browser", glyph: "browser", color: "#f2762e", cpu: 0.09 },
];

const disk = { freeGB: 148, totalGB: 494, swapFilesGB: 16 };

const pressureName: Record<Pressure, string> = {
  normal: "Normal",
  warning: "Warning",
  critical: "Critical",
};
const levelOf = (swap: number) =>
  swap >= criticalGB ? "critical" : swap >= highGB ? "high" : "normal";

/** The time of day some minutes ago. */
const clock = (minutesAgo: number) =>
  new Date(Date.now() - minutesAgo * 60_000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const chart = { width: 340, height: 128 };

function SwapChart({
  points,
  hover,
  onHover,
}: {
  points: Sample[];
  hover: number | null;
  onHover: (index: number | null) => void;
}) {
  const top = Math.max(criticalGB * 1.2, Math.max(...points.map((point) => point.swap)) * 1.12);
  const x = (index: number) => (index / (points.length - 1)) * chart.width;
  const y = (swap: number) => chart.height * (1 - swap / top);
  const line = points.map((point, index) => `${x(index).toFixed(1)} ${y(point.swap).toFixed(1)}`).join("L");
  const shown = hover ?? points.length - 1;
  const high = highGB / top;
  const critical = criticalGB / top;

  // Hard stops, not a blend: each band is one level.
  const stops = [
    ["normal", 0], ["normal", high],
    ["high", high], ["high", critical],
    ["critical", critical], ["critical", 1],
  ] as const;

  return (
    <div
      className="headroom-chart"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const at = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
        onHover(Math.round(at * (points.length - 1)));
      }}
      onPointerLeave={() => onHover(null)}
      onPointerCancel={() => onHover(null)}
    >
      <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label="Swap over time">
        <defs>
          <linearGradient id="headroom-zones" x1="0" y1={chart.height} x2="0" y2="0" gradientUnits="userSpaceOnUse">
            {stops.map(([level, offset], index) => (
              <stop key={index} offset={offset} stopColor={`var(--headroom-${level})`} />
            ))}
          </linearGradient>
        </defs>
        {[["High", highGB], ["Critical", criticalGB]].map(([name, gb]) => (
          <g key={name} className="headroom-threshold">
            <path d={`M0 ${y(Number(gb))}H${chart.width}`} />
            <text x="0" y={y(Number(gb)) - 6}>{`${name} ${gb} GB`}</text>
          </g>
        ))}
        <path d={`M0 ${chart.height}L${line}L${chart.width} ${chart.height}Z`} fill="url(#headroom-zones)" opacity=".24" />
        <path d={`M${line}`} fill="none" stroke="url(#headroom-zones)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {hover !== null && <path className="headroom-cursor" d={`M${x(hover)} 0V${chart.height}`} />}
        <circle cx={x(shown)} cy={y(points[shown].swap)} r="4.5" fill={`var(--headroom-${levelOf(points[shown].swap)})`} />
      </svg>
    </div>
  );
}

function PressureStrip({ points, hover }: { points: Sample[]; hover: number | null }) {
  const runs: { pressure: Pressure; length: number }[] = [];
  for (const { pressure } of points) {
    const last = runs.at(-1);
    if (last?.pressure === pressure) last.length += 1;
    else runs.push({ pressure, length: 1 });
  }
  return (
    <div className="headroom-strip">
      {runs.map((run, index) => (
        <i key={index} data-pressure={run.pressure} style={{ flexGrow: run.length }} />
      ))}
      {hover !== null && <b style={{ left: `${(hover / (points.length - 1)) * 100}%` }} />}
    </div>
  );
}

function Cpu() {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setBeat((value) => value + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  const loads = apps
    .map((app, index) => ({
      ...app,
      cpu: app.cpu * (1 + 0.22 * Math.sin(beat * 1.7 + index * 2)),
    }))
    .sort((a, b) => b.cpu - a.cpu);
  const total = loads.reduce((sum, app) => sum + app.cpu, 0);
  const percent = (share: number) => `${Math.round(share * 100)}%`;

  return (
    <div className="headroom-column">
      <p>
        <span className="mac-secondary">CPU</span>
        <strong>{percent(total)}</strong>
      </p>
      <div className="headroom-busiest">
        {loads.slice(0, 3).map((app) => (
          <div key={app.name} style={{ "--tint": app.color, "--share": app.cpu } as CSSProperties}>
            <AppIcon glyph={app.glyph} color={app.color} size={16} />
            <span>{app.name}</span>
            <strong>{percent(app.cpu)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function Disk({ level }: { level: string }) {
  const cells = 48;
  const cell = disk.totalGB / cells;
  const free = Math.round(disk.freeGB / cell);
  const swap = Math.max(1, Math.round(disk.swapFilesGB / cell));
  const used = cells - free - swap;

  return (
    <div className="headroom-column">
      <p>
        <span className="mac-secondary">Disk</span>
        <strong>{disk.freeGB} GB free</strong>
      </p>
      <div className="headroom-disk" style={{ "--level": `var(--headroom-${level})` } as CSSProperties}>
        {Array.from({ length: cells }, (_, index) => (
          <i key={index} data-fill={index < used ? "used" : index < used + swap ? "swap" : "free"} />
        ))}
      </div>
      <p className="headroom-legend" style={{ "--level": `var(--headroom-${level})` } as CSSProperties}>
        <i />
        <span>Swap files</span>
        <strong>{disk.swapFilesGB} GB</strong>
      </p>
    </div>
  );
}

export function HeadroomPanel() {
  const [span, setSpan] = useState<Span>("1H");
  const [hover, setHover] = useState<number | null>(null);
  /** Left blank in the built page, which can't know the visitor's time. */
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);

  const points = series(span);
  const last = points.length - 1;
  const shown = points[hover ?? last];

  return (
    <div className="mac-panel headroom">
      <div className="headroom-swap">
        <div className="headroom-header">
          <div className="mac-heading">
            <span>{hover === null ? "Swap" : `Swap at ${clock(shown.minutesAgo)}`}</span>
            <strong>{shown.swap.toFixed(1)} GB</strong>
          </div>
          <div className="mac-segments" role="group" aria-label="Range">
            {(["1H", "24H"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={span === option} onClick={() => setSpan(option)}>
                {option}
              </button>
            ))}
          </div>
          <GearIcon className="mac-gear" />
        </div>
        <SwapChart points={points} hover={hover} onHover={setHover} />
        <div className="headroom-pressure" data-pressure={shown.pressure}>
          <p>
            <span className="mac-secondary">Memory pressure</span>
            {shown.pressure !== "normal" && <WarningIcon />}
            <strong>{pressureName[shown.pressure]}</strong>
          </p>
          <PressureStrip points={points} hover={hover} />
          <p className="mac-secondary">
            <span>{started && clock(points[0].minutesAgo)}</span>
            <span>Now</span>
          </p>
        </div>
      </div>
      <hr />
      <div className="headroom-columns">
        <Cpu />
        <Disk level={levelOf(points[last].swap)} />
      </div>
    </div>
  );
}
