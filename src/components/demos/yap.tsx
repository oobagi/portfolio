"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./yap.css";

type Mode = "idle" | "recording" | "processing" | "noSpeech";

const lines = [
  "Running ten minutes late, start without me and I'll catch up.",
  "Can you send me the photos from Saturday when you get a chance?",
  "Let's move the meeting to Thursday, since half the team is out.",
  "Remind me to water the plants before we leave on Friday.",
];

/** Roughly how fast people talk. */
const wordsPerSecond = 3.4;
const barScale = [0.35, 0.45, 0.6, 0.78, 0.92, 1, 0.94, 0.8, 0.63, 0.48, 0.38];

/** What Yap would have heard in that time, cut at a word. */
function hear(line: string, seconds: number) {
  const words = line.split(" ");
  const heard = words.slice(0, Math.max(1, Math.round(seconds * wordsPerSecond)));
  const text = heard.join(" ").replace(/[,.]$/, "");
  return heard.length === words.length ? line : `${text}.`;
}

export function YapDemo() {
  const [mode, setMode] = useState<Mode>("idle");
  const [handsFree, setHandsFree] = useState(false);
  const [paused, setPaused] = useState(false);
  const [text, setText] = useState(lines[lines.length - 1]);
  const [pressed, setPressed] = useState(false);
  const bars = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const spoken = useRef(0);
  const turn = useRef(0);
  const listening = mode === "recording" && !paused;

  // Drive the bars from a pretend voice, and count how long it has talked.
  useEffect(() => {
    if (!listening) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      spoken.current += (now - last) / 1000;
      last = now;
      const time = spoken.current;
      const syllable = Math.max(0, Math.sin(time * 11) * 0.5 + 0.5) * (0.55 + 0.45 * Math.sin(time * 2.7));
      if (!still) {
        bars.current?.querySelectorAll("i").forEach((bar, index) => {
          const band = syllable * 0.7 + 0.3 * Math.abs(Math.sin(time * 9 + index * 1.4));
          bar.style.height = `${5 + 23 * barScale[index] * band ** 0.6}px`;
        });
        pill.current?.style.setProperty("--bounce", String(1 + syllable ** 1.5 * 0.12));
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [listening]);

  useEffect(() => {
    if (mode !== "processing" && mode !== "noSpeech") return;
    const timer = setTimeout(() => {
      if (mode === "processing") {
        setText(hear(lines[turn.current % lines.length], spoken.current));
        turn.current += 1;
      }
      setMode("idle");
    }, mode === "processing" ? 900 : 600);
    return () => clearTimeout(timer);
  }, [mode]);

  function start(free: boolean) {
    spoken.current = 0;
    setPaused(false);
    setHandsFree(free);
    setMode("recording");
  }

  const stop = useCallback(() => {
    setHandsFree(false);
    setPaused(false);
    setMode(spoken.current < 0.3 ? "noSpeech" : "processing");
  }, []);

  function press() {
    if (mode !== "idle") return;
    setPressed(true);
    start(false);
  }

  const release = useCallback(() => {
    setPressed(false);
    if (pressed) stop();
  }, [pressed, stop]);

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

  return (
    <div className="stage yap" data-mode={mode} data-hands-free={handsFree || undefined}>
      <p className="yap-text" aria-live="polite">
        <span key={text}>{text}</span>
        <i aria-hidden="true" />
      </p>
      <div className="yap-overlay">
        <div className="yap-lava" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <button
          type="button"
          className="yap-prompt"
          data-pressed={pressed || undefined}
          onPointerDown={(event) => {
            if (event.button === 0) press();
          }}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.repeat || (event.key !== " " && event.key !== "Enter")) return;
            event.preventDefault();
            press();
          }}
          onKeyUp={release}
          onBlur={release}
        >
          Hold <kbd>fn</kbd> to start recording
        </button>
        <div className="yap-pill" ref={pill}>
          {mode === "idle" ? (
            <button type="button" className="yap-pill-idle" aria-label="Record hands-free" onClick={() => start(true)} />
          ) : (
            <>
              {handsFree && (
                <button type="button" className="yap-pause" aria-label={paused ? "Resume" : "Pause"} onClick={() => setPaused(!paused)}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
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
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <rect width="10" height="10" rx="2" fill="currentColor" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
