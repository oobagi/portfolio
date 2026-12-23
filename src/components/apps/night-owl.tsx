"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Pause, Play } from "lucide-react";
import { calls } from "./night-owl-calls";
import "./night-owl.css";

const waveform = [
  14, 26, 20, 44, 62, 38, 70, 88, 52, 96, 74, 40, 58, 30, 22, 46, 68, 36, 80, 58, 44, 24, 52, 76, 34, 62, 90,
  48, 70, 38, 54, 28, 18, 12,
];

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** The call player from callnightowl.com, with the site's own demo calls. */
export function NightOwlPanel() {
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const call = calls[index];
  const spoken = call.lines.filter(([, start]) => start <= time);
  // Until it plays, show what the call is about.
  const lines = spoken.length > 0 ? spoken : call.lines.slice(1, 3);

  // Keep the newest line in view, without moving the page.
  useEffect(() => {
    list.current?.scrollTo({ top: spoken.length > 0 ? list.current.scrollHeight : 0, behavior: "smooth" });
  }, [index, spoken.length]);

  function choose(next: number) {
    if (next === index) return;
    audio.current?.pause();
    // Changing the recording drops the pause event.
    setPlaying(false);
    setIndex(next);
    setTime(0);
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => setPlaying(false));
    else player.pause();
  }

  function seek(seconds: number) {
    setTime(seconds);
    if (audio.current) audio.current.currentTime = seconds;
  }

  return (
    <div className="night-owl">
      <div className="night-owl-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={call.photo} alt="" width={760} height={428} />
        <span style={{ "--tone": call.tone } as React.CSSProperties}>{call.outcome}</span>
      </div>
      <div className="night-owl-calls" role="group" aria-label="Demo calls">
        {calls.map(({ id, label }, item) => (
          <button key={id} type="button" aria-pressed={item === index} onClick={() => choose(item)}>
            {label}
          </button>
        ))}
      </div>
      <ol ref={list} tabIndex={0} aria-label="Call transcript">
        {lines.map(([from, start, text]) => (
          <li key={`${index}-${start}`} data-from={from}>
            {from === "tool" && <CalendarDays aria-hidden="true" />}
            {text}
          </li>
        ))}
      </ol>
      <div className="night-owl-player">
        <button type="button" aria-label={playing ? "Pause the call" : "Play the call"} onClick={toggle}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <div className="night-owl-wave">
          {waveform.map((height, bar) => (
            <i
              key={bar}
              style={{ height: `${height}%` }}
              data-played={time / call.duration >= (bar + 0.5) / waveform.length || undefined}
            />
          ))}
          <input
            type="range"
            min={0}
            max={call.duration}
            step={1}
            value={Math.min(time, call.duration)}
            aria-label="Position in the call"
            aria-valuetext={clock(time)}
            onChange={(event) => seek(Number(event.target.value))}
          />
        </div>
        <span>
          {clock(time)} / {clock(call.duration)}
        </span>
      </div>
      <audio
        ref={audio}
        src={call.audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => {
          if (!event.currentTarget.paused) setTime(event.currentTarget.currentTime);
        }}
      />
    </div>
  );
}
