"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { createStore } from "@/lib/store";
import { AppIcon, GearIcon, SpeakerIcon, type AppGlyph } from "./icons";

interface Channel {
  name: string;
  glyph: AppGlyph;
  color: string;
}

const channels: Channel[] = [
  { name: "Browser", glyph: "browser", color: "#3b82f6" },
  { name: "Game", glyph: "game", color: "#8b5cf6" },
  { name: "Meeting", glyph: "meeting", color: "#22a559" },
  { name: "Music", glyph: "music", color: "#f0476b" },
];

interface MixyState {
  master: number;
  lastMaster: number;
  levels: Record<string, number>;
  unmuted: Record<string, number>;
}

export const mixy = createStore<MixyState>({
  master: 0.8,
  lastMaster: 0.8,
  levels: { Browser: 0.5, Game: 0, Meeting: 1, Music: 0.35 },
  unmuted: { Game: 0.7 },
});

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (value: number) => `${Math.round(value * 100)}%`;

function setMaster(master: number) {
  const { master: current, lastMaster } = mixy.get();
  mixy.set({ master, lastMaster: master === 0 && current > 0 ? current : lastMaster });
}

function setLevel(name: string, level: number) {
  const { levels, unmuted } = mixy.get();
  mixy.set({
    levels: { ...levels, [name]: level },
    unmuted: level === 0 && levels[name] > 0 ? { ...unmuted, [name]: levels[name] } : unmuted,
  });
}

/** Arrow keys move a dial or fader the way they move a native slider. */
function step(key: string, value: number) {
  if (key === "ArrowUp" || key === "ArrowRight") return clamp(value + 0.05);
  if (key === "ArrowDown" || key === "ArrowLeft") return clamp(value - 0.05);
  if (key === "Home") return 0;
  if (key === "End") return 1;
  return null;
}

function MasterKnob({ level }: { level: number }) {
  const drag = useRef<{ x: number; y: number; level: number } | null>(null);
  const radius = 23.75;
  const length = 2 * Math.PI * radius;
  const arc = (share: number) => `${length * 0.75 * share} ${length}`;

  return (
    <div
      className="mixy-knob"
      role="slider"
      tabIndex={0}
      aria-label="Master volume"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(level * 100)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, level };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start) return;
        const moved = event.clientX - start.x - (event.clientY - start.y);
        setMaster(clamp(start.level + moved / 150));
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onDoubleClick={() => setMaster(1)}
      onKeyDown={(event) => {
        const next = step(event.key, level);
        if (next === null) return;
        event.preventDefault();
        setMaster(next);
      }}
    >
      <svg width="56" height="56" viewBox="-28 -28 56 56" aria-hidden="true">
        <g transform="rotate(135)" fill="none" strokeWidth="4.5" strokeLinecap="round">
          <circle r={radius} className="mixy-knob-track" strokeDasharray={arc(1)} />
          {level > 0 && <circle r={radius} className="mixy-knob-level" strokeDasharray={arc(level)} />}
        </g>
        <circle r="20.5" className="mixy-knob-face" />
        <rect
          x="8"
          y="-1.5"
          width="10"
          height="3"
          rx="1.5"
          fill="currentColor"
          transform={`rotate(${135 + 270 * level})`}
        />
      </svg>
    </div>
  );
}

function Fader({ channel, level }: { channel: Channel; level: number }) {
  const { name, glyph, color } = channel;

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = clamp((event.clientX - box.left) / box.width);
    // Easy to land exactly on silent, half and full.
    const snapped = [0, 0.5, 1].find((stop) => Math.abs(stop - at) < 0.015);
    setLevel(name, snapped ?? Math.round(at * 100) / 100);
  }

  return (
    <div className="mixy-fader" data-muted={level === 0 || undefined}>
      <div
        className="mixy-bar"
        role="slider"
        tabIndex={0}
        aria-label={`${name} volume`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(level * 100)}
        style={{ "--level": level, "--tint": color } as CSSProperties}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
        onKeyDown={(event) => {
          const next = step(event.key, level);
          if (next === null) return;
          event.preventDefault();
          setLevel(name, next);
        }}
      />
      <span className="mixy-icon">
        <AppIcon glyph={glyph} color={color} size={26} />
      </span>
      <span className="mixy-name">{name}</span>
      <span className="mixy-value">{percent(level)}</span>
      <button
        type="button"
        className="mixy-mute"
        aria-label={`${level === 0 ? "Unmute" : "Mute"} ${name}`}
        onClick={() => setLevel(name, level > 0 ? 0 : (mixy.get().unmuted[name] ?? 1))}
      >
        <SpeakerIcon muted={level === 0} width={15} height={15} />
      </button>
    </div>
  );
}

export function MixyPanel() {
  const { master, lastMaster, levels } = mixy.use();

  return (
    <div className="mac-panel mixy">
      <div className="mixy-header">
        <MasterKnob level={master} />
        <div className="mac-heading">
          <span>Master</span>
          <strong>{percent(master)}</strong>
        </div>
        <button
          type="button"
          className="mac-button"
          aria-label={master === 0 ? "Unmute everything" : "Mute everything"}
          onClick={() => setMaster(master === 0 ? lastMaster : 0)}
        >
          <SpeakerIcon muted={master === 0} />
        </button>
        <GearIcon className="mac-gear" />
      </div>
      <div className="mixy-faders">
        {channels.map((channel) => (
          <Fader key={channel.name} channel={channel} level={levels[channel.name]} />
        ))}
      </div>
    </div>
  );
}
