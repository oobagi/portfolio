"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "./yap.css";

const sentences = [
  "Running ten minutes late, start without me and I'll catch up.",
  "Can you send me the photos from Saturday when you get a chance?",
  "Let's move the meeting to Thursday, since half the team is out.",
  "Remind me to water the plants before we leave on Friday.",
];

/** How tall each bar grows compared with the middle one. */
const barScale = [0.35, 0.45, 0.6, 0.78, 0.92, 1, 0.94, 0.8, 0.63, 0.48, 0.38];

/** Yap's recording controls. Nothing is recorded: letting go types a sample sentence. */
export function YapPanel() {
  const [mode, setMode] = useState<"idle" | "recording" | "processing">("idle");
  const [held, setHeld] = useState(false);
  const [turn, setTurn] = useState(0);

  function press() {
    if (mode !== "idle") return;
    setHeld(true);
    setMode("recording");
  }

  // Letting go anywhere ends the press.
  useEffect(() => {
    if (!held) return;
    const release = () => setHeld(false);
    const events = ["pointerup", "pointercancel", "keyup", "blur"];
    events.forEach((name) => window.addEventListener(name, release));
    return () => events.forEach((name) => window.removeEventListener(name, release));
  }, [held]);

  // A quick tap still shows the bars for a moment.
  useEffect(() => {
    if (mode === "idle" || held) return;
    const timer = setTimeout(() => {
      if (mode === "recording") return setMode("processing");
      setTurn((value) => value + 1);
      setMode("idle");
    }, 500);
    return () => clearTimeout(timer);
  }, [mode, held]);

  return (
    <div className="yap" data-mode={mode}>
      <p className="yap-text" aria-live="polite">
        <span key={turn}>{sentences[turn % sentences.length]}</span>
        <i aria-hidden="true" />
      </p>
      <div className="yap-lava" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="yap-overlay">
        <button
          type="button"
          className="yap-prompt"
          data-pressed={held || undefined}
          onPointerDown={(event) => {
            if (event.button === 0) press();
          }}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (!event.repeat) press();
          }}
          onClick={(event) => {
            // Screen readers click without pressing.
            if (event.detail === 0 && mode === "idle") setMode("recording");
          }}
        >
          Hold <kbd>fn</kbd> to start recording
        </button>
        <div className="yap-pill" aria-hidden="true">
          {mode !== "idle" && (
            <div className="yap-bars">
              {barScale.map((scale, index) => (
                <i key={index} style={{ "--tall": scale, "--index": index } as CSSProperties} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
