"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { createStore, useInBrowser } from "@/lib/store";
import { treemap } from "@/lib/treemap";
import {
  criticalGB,
  disk,
  groups as allGroups,
  highGB,
  series,
  type Group,
  type Part,
  type Pressure,
  type Sample,
  type Span,
} from "./headroom-data";
import { AppIcon, ChevronIcon, GearIcon, StopIcon, WarningIcon } from "./icons";

const headroom = createStore<{ stopped: string[] }>({ stopped: [] });

const key = (group: Group, part: Part) => `${group.name}/${part.name}`;
const memory = (gb: number) => (gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(gb * 1024)} MB`);
const size = (parts: Part[]) => parts.reduce((sum, part) => sum + part.gb, 0);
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

/** What's still running, and how much swap stopping things has given back. */
function useRunning() {
  const { stopped } = headroom.use();
  let freed = 0;
  const running = allGroups.flatMap((group) => {
    const parts = group.parts.filter((part) => !stopped.includes(key(group, part)));
    freed += size(group.parts) - size(parts);
    return parts.length > 0 ? [{ ...group, parts }] : [];
  });
  running.sort((a, b) => size(b.parts) - size(a.parts));
  return { groups: running, freed };
}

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

const map = { width: 342, height: 240 };

function MemoryMap({ groups }: { groups: Group[] }) {
  const [openName, setOpenName] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [asking, setAsking] = useState<string[]>([]);
  const [stopping, setStopping] = useState<string[]>([]);
  const open = groups.find((group) => group.name === openName);

  // Simulators take a moment to shut down.
  useEffect(() => {
    if (stopping.length === 0) return;
    const timer = setTimeout(() => {
      headroom.set({ stopped: [...headroom.get().stopped, ...stopping] });
      setStopping([]);
    }, 900);
    return () => clearTimeout(timer);
  }, [stopping]);

  const tiles = open
    ? [...open.parts]
        .sort((a, b) => b.gb - a.gb)
        .map((part) => ({ id: key(open, part), name: part.name, gb: part.gb, group: open, part }))
    : groups.map((group) => ({ id: group.name, name: group.name, gb: size(group.parts), group, part: undefined }));
  const rects = treemap(tiles.map((tile) => tile.gb), map.width, map.height);
  const hot = tiles.find((tile) => tile.id === hovered);
  const stoppable = open?.parts.filter((part) => part.canStop && !stopping.includes(key(open, part))) ?? [];

  function show(name: string | null) {
    setOpenName(name);
    setHovered(null);
    setAsking([]);
  }

  return (
    <div className="headroom-map">
      <div className="headroom-map-header">
        {asking.length > 0 ? (
          <>
            <strong>
              {asking.length === 1 ? `Stop ${asking[0].split("/")[1]}?` : `Stop all ${asking.length}?`}
            </strong>
            <button type="button" className="mac-push" onClick={() => setAsking([])}>
              Cancel
            </button>
            <button
              type="button"
              className="mac-push mac-push-stop"
              onClick={() => {
                setStopping(asking);
                setAsking([]);
              }}
            >
              Stop
            </button>
          </>
        ) : (
          <>
            {open ? (
              <button type="button" className="headroom-back" onClick={() => show(null)}>
                <ChevronIcon />
                <AppIcon glyph={open.glyph} color={open.color} size={18} />
                <strong>{open.name}</strong>
              </button>
            ) : (
              <span className="mac-secondary">Memory by app</span>
            )}
            <span className="headroom-readout">
              {hot ? (
                <>
                  <span className="mac-secondary">{hot.name}</span> <strong>{memory(hot.gb)}</strong>
                </>
              ) : (
                open && <strong>{memory(size(open.parts))}</strong>
              )}
            </span>
            {open && stoppable.length > 1 && (
              <button type="button" className="mac-push" onClick={() => setAsking(stoppable.map((part) => key(open, part)))}>
                Stop All
              </button>
            )}
          </>
        )}
      </div>
      <div className="headroom-tiles" key={open?.name}>
        {tiles.map((tile, index) => {
          const rect = rects[index];
          const width = rect.width - 2;
          const height = rect.height - 2;
          const labeled = width >= 62 && height >= 44;
          const both = labeled && height >= 60;
          const icon = height >= 96 && width >= 96 ? 32 : 20;
          return (
            <div
              key={tile.id}
              className="headroom-tile"
              data-stopping={stopping.includes(tile.id) || undefined}
              style={
                {
                  "--tint": tile.group.color,
                  left: `${(rect.x / map.width) * 100}%`,
                  top: rect.y,
                  width: `calc(${(rect.width / map.width) * 100}% - 2px)`,
                  height,
                } as CSSProperties
              }
              onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(tile.id)}
              onPointerLeave={() => setHovered(null)}
            >
              {!tile.part && (
                <button
                  type="button"
                  className="headroom-open"
                  aria-label={`${tile.name}, ${memory(tile.gb)}`}
                  onClick={() => show(tile.name)}
                />
              )}
              {!tile.part && (both || !labeled) && (
                <AppIcon glyph={tile.group.glyph} color={tile.group.color} size={labeled ? icon : Math.min(20, width - 6, height - 6)} />
              )}
              {labeled && (
                <span className="headroom-label">
                  <strong>{tile.name}</strong>
                  <span>{memory(tile.gb)}</span>
                </span>
              )}
              {tile.part?.canStop && (
                <button
                  type="button"
                  className="headroom-stop"
                  aria-label={`Stop ${tile.name}`}
                  disabled={stopping.includes(tile.id)}
                  onClick={() => setAsking([tile.id])}
                >
                  <StopIcon />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Cpu({ groups }: { groups: Group[] }) {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setBeat((value) => value + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  const loads = groups
    .map((group, index) => ({
      ...group,
      cpu: Math.max(0.01, group.cpu * (1 + 0.22 * Math.sin(beat * 1.7 + index * 2))),
    }))
    .sort((a, b) => b.cpu - a.cpu);
  const total = loads.reduce((sum, group) => sum + group.cpu, 0);
  const percent = (share: number) => `${Math.round(share * 100)}%`;

  return (
    <div className="headroom-column">
      <p>
        <span className="mac-secondary">CPU</span>
        <strong>{percent(total)}</strong>
      </p>
      <div className="headroom-busiest">
        {loads.slice(0, 3).map((group) => (
          <div key={group.name} style={{ "--tint": group.color, "--share": group.cpu } as CSSProperties}>
            <AppIcon glyph={group.glyph} color={group.color} size={16} />
            <span>{group.name}</span>
            <strong>{percent(group.cpu)}</strong>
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
  const { groups, freed } = useRunning();
  const [span, setSpan] = useState<Span>("1H");
  const [hover, setHover] = useState<number | null>(null);
  const inBrowser = useInBrowser();

  const points = series(span);
  const last = points.length - 1;
  // Stopping something shows up at the end of the line, as it would in the app.
  points[last] = { ...points[last], swap: Math.max(1, points[last].swap - freed) };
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
            <span>{inBrowser && clock(points[0].minutesAgo)}</span>
            <span>Now</span>
          </p>
        </div>
      </div>
      <hr />
      <MemoryMap groups={groups} />
      <hr />
      <div className="headroom-columns">
        <Cpu groups={groups} />
        <Disk level={levelOf(points[last].swap)} />
      </div>
    </div>
  );
}

/** Headroom's menu bar icon: the last hour of swap, and how much there is now. */
export function HeadroomIcon() {
  const { freed } = useRunning();
  const points = series("1H").filter((_, index) => index % 6 === 0);
  const line = points
    .map((point, index) => `${(1 + (index / (points.length - 1)) * 16).toFixed(1)} ${(13 - (point.swap / 25) * 12).toFixed(1)}`)
    .join("L");
  return (
    <>
      <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
        <path d={`M1 13L${line}L17 13Z`} fill="currentColor" opacity=".4" />
        <path d={`M${line}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="menubar-time">{Math.round(points[points.length - 1].swap - freed)}G</span>
    </>
  );
}
