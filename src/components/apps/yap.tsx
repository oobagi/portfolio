"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hear, startListening, type Listener } from "./yap-listen";
import "./yap.css";

/** `asking` is while the browser asks to use the microphone. */
type Mode = "idle" | "asking" | "recording" | "processing" | "noSpeech";

/** How tall each bar grows compared with the middle one. */
const barScale = [0.35, 0.45, 0.6, 0.78, 0.92, 1, 0.94, 0.8, 0.63, 0.48, 0.38];

/**
 * Yap's recording controls. They listen for real when the browser can turn
 * speech into text. Otherwise they type a sample sentence.
 */
export function YapPanel() {
  const [mode, setMode] = useState<Mode>("idle");
  const [handsFree, setHandsFree] = useState(false);
  const [paused, setPaused] = useState(false);
  const [text, setText] = useState("Running ten minutes late, start without me and I'll catch up.");
  const [pressed, setPressed] = useState(false);
  const bars = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const listener = useRef<Listener | null>(null);
  const spoken = useRef(0);
  const listening = mode === "recording" && !paused;

  // Drive the bars from the voice, and count how long it has talked.
  useEffect(() => {
    if (!listening) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      spoken.current += (now - last) / 1000;
      last = now;
      const time = spoken.current;
      const loudness = listener.current?.level(time) ?? 0;
      if (!still) {
        bars.current?.querySelectorAll("i").forEach((bar, index) => {
          const band = loudness * (0.7 + 0.3 * Math.abs(Math.sin(time * 9 + index * 1.4)));
          bar.style.height = `${5 + 23 * barScale[index] * band ** 0.6}px`;
        });
        pill.current?.style.setProperty("--bounce", String(1 + loudness ** 1.5 * 0.12));
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [listening]);

  useEffect(() => {
    if (mode !== "noSpeech") return;
    const timer = setTimeout(() => setMode("idle"), 600);
    return () => clearTimeout(timer);
  }, [mode]);

  useEffect(() => () => listener.current?.cancel(), []);

  async function start(free: boolean) {
    spoken.current = 0;
    setPaused(false);
    setHandsFree(free);
    setMode("asking");
    const next = startListening();
    listener.current = next;
    const ready = await next.ready;
    if (listener.current !== next) return;
    if (ready) {
      setMode("recording");
      return;
    }
    listener.current = null;
    setHandsFree(false);
    setMode("idle");
  }

  const stop = useCallback(async () => {
    const current = listener.current;
    if (!current) return;
    setHandsFree(false);
    setPaused(false);
    if (spoken.current < 0.3) {
      current.cancel();
      listener.current = null;
      setMode("noSpeech");
      return;
    }
    setMode("processing");
    const words = hear(await current.finish());
    if (listener.current !== current) return;
    listener.current = null;
    if (words) setText(words);
    setMode(words ? "idle" : "noSpeech");
  }, []);

  function press() {
    if (mode !== "idle") return;
    setPressed(true);
    void start(false);
  }

  const release = useCallback(() => {
    setPressed(false);
    if (!pressed) return;
    // The browser's question ends the press, so keep recording hands-free.
    if (mode === "asking") setHandsFree(true);
    else void stop();
  }, [mode, pressed, stop]);

  // Letting go anywhere ends the recording.
  useEffect(() => {
    if (!pressed) return;
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, [pressed, release]);

  function togglePause() {
    listener.current?.pause(!paused);
    setPaused(!paused);
  }

  const active = mode !== "idle" && mode !== "asking";

  return (
    <div className="yap" data-mode={mode} data-hands-free={(handsFree && active) || undefined}>
      <p className="yap-text" aria-live="polite">
        <span key={text}>{text}</span>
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
          data-pressed={pressed || undefined}
          onPointerDown={(event) => {
            if (event.button === 0) press();
          }}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (!event.repeat) press();
          }}
          onKeyUp={release}
          onBlur={release}
        >
          Hold <kbd>fn</kbd> to start recording
        </button>
        <div className="yap-pill" ref={pill}>
          {active ? (
            <>
              {handsFree && (
                <button
                  type="button"
                  className="yap-pause"
                  aria-label={paused ? "Resume" : "Pause"}
                  onClick={togglePause}
                >
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                    {paused ? (
                      <path d="M2.5 1.6v8.8c0 .6.7 1 1.2.7l6.8-4.4c.5-.3.5-1 0-1.4L3.7.9c-.5-.3-1.2.1-1.2.7Z" />
                    ) : (
                      <path d="M2 1h2.8v10H2Zm5.2 0H10v10H7.2Z" />
                    )}
                  </svg>
                </button>
              )}
              <div className="yap-bars" ref={bars} data-paused={paused || undefined}>
                {barScale.map((_, index) => (
                  <i key={index} style={{ animationDelay: `${index * 0.06}s` }} />
                ))}
              </div>
              {handsFree && (
                <button type="button" className="yap-stop" aria-label="Stop" onClick={stop}>
                  <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true">
                    <rect width="10" height="10" rx="2" fill="currentColor" />
                  </svg>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="yap-pill-idle"
              aria-label="Record hands-free"
              onClick={() => {
                if (mode === "idle") void start(true);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
