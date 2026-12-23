"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { AppIcon, GearIcon, SpeakerIcon, type AppGlyph } from "./icons";
import "./apps.css";

interface Channel {
  name: string;
  glyph: AppGlyph;
  color: string;
  start: number;
}

const channels: Channel[] = [
  { name: "Browser", glyph: "browser", color: "#3b82f6", start: 0.5 },
  { name: "Game", glyph: "game", color: "#8b5cf6", start: 0 },
  { name: "Meeting", glyph: "meeting", color: "#22a559", start: 1 },
  { name: "Music", glyph: "music", color: "#f0476b", start: 0.35 },
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Arrow keys move a dial or fader the way they move a native slider. */
function step(key: string, value: number) {
  if (key === "ArrowUp" || key === "ArrowRight") return clamp(value + 0.05);
  if (key === "ArrowDown" || key === "ArrowLeft") return clamp(value - 0.05);
  if (key === "Home") return 0;
  if (key === "End") return 1;
  return null;
}

function MasterKnob({ level, onChange }: { level: number; onChange: (level: number) => void }) {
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
        onChange(clamp(start.level + moved / 150));
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onDoubleClick={() => onChange(1)}
      onKeyDown={(event) => {
        const next = step(event.key, level);
        if (next === null) return;
        event.preventDefault();
        onChange(next);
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

function Fader({ name, glyph, color, start }: Channel) {
  const [level, setLevel] = useState(start);
  /** Where unmuting goes back to. */
  const [unmuted, setUnmuted] = useState(start || 0.7);

  function change(next: number) {
    if (next === 0 && level > 0) setUnmuted(level);
    setLevel(next);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = clamp((event.clientX - box.left) / box.width);
    // Easy to land exactly on silent, half and full.
    const snapped = [0, 0.5, 1].find((stop) => Math.abs(stop - at) < 0.015);
    change(snapped ?? Math.round(at * 100) / 100);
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
          change(next);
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
        onClick={() => change(level > 0 ? 0 : unmuted)}
      >
        <SpeakerIcon muted={level === 0} width={15} height={15} />
      </button>
    </div>
  );
}

export function MixyPanel() {
  const [master, setLevel] = useState(0.8);
  const [unmuted, setUnmuted] = useState(0.8);

  function setMaster(next: number) {
    if (next === 0 && master > 0) setUnmuted(master);
    setLevel(next);
  }

  return (
    <div className="mac-panel mixy">
      <div className="mixy-header">
        <MasterKnob level={master} onChange={setMaster} />
        <div className="mac-heading">
          <span>Master</span>
          <strong>{percent(master)}</strong>
        </div>
        <button
          type="button"
          className="mac-button"
          aria-label={master === 0 ? "Unmute everything" : "Mute everything"}
          onClick={() => setMaster(master === 0 ? unmuted : 0)}
        >
          <SpeakerIcon muted={master === 0} />
        </button>
        <GearIcon className="mac-gear" />
      </div>
      <div className="mixy-faders">
        {channels.map((channel) => (
          <Fader key={channel.name} {...channel} />
        ))}
      </div>
    </div>
  );
}
