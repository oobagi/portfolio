"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { desktop, macApps, OpenPanel, type MacAppId } from "@/components/mac/apps";
import { ThemeToggle } from "@/components/theme-toggle";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  // The width is reserved in CSS, so nothing moves when the time appears.
  return (
    <time className="menubar-clock">
      {now &&
        `${now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replaceAll(",", "")}  ${now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`}
    </time>
  );
}

export function MenuBar({ hasPosts }: { hasPosts: boolean }) {
  const bar = useRef<HTMLElement>(null);
  const { app, floating, hero } = desktop.use();

  useEffect(() => {
    if (!floating) return;
    const close = () => desktop.set({ floating: false });
    const onPointerDown = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [floating]);

  function open(id: MacAppId) {
    desktop.set({ app: id, floating: !hero && !(floating && app === id) });
  }

  return (
    <header className="menubar" ref={bar}>
      <div className="menubar-inner">
        <nav className="menubar-menu" aria-label="Main">
          <Link href="/" className="menubar-name">
            <svg viewBox="38 147 434 222" width="26" height="13" fill="currentColor" aria-hidden="true">
              <path d="M138.977 147.318H197.358V296.892C197.287 311.097 193.7 323.597 186.598 334.392C179.567 345.116 169.837 353.497 157.408 359.534C145.05 365.5 130.81 368.483 114.688 368.483C100.696 368.483 87.9119 366.068 76.3352 361.239C64.7585 356.338 55.5256 348.668 48.6364 338.227C41.7472 327.716 38.3381 314.08 38.4091 297.318H97.642C97.8551 302.787 98.7784 307.403 100.412 311.168C102.116 314.932 104.46 317.773 107.443 319.69C110.497 321.537 114.19 322.46 118.523 322.46C122.926 322.46 126.619 321.501 129.602 319.584C132.656 317.666 134.964 314.825 136.527 311.061C138.089 307.226 138.906 302.503 138.977 296.892V147.318ZM217.827 365.5L153.481 147.318H219.532L249.362 281.551H251.066L286.435 147.318H338.424L373.793 281.977H375.498L405.327 147.318H471.379L407.032 365.5H350.356L313.282 243.625H311.577L274.504 365.5H217.827Z" />
            </svg>
            <span>Jaden Watson</span>
          </Link>
          <Link href="/#work">Work</Link>
          {hasPosts && <Link href="/blog">Writing</Link>}
          <a href="/jadenwatson.pdf" target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          <a href="https://github.com/oobagi" target="_blank" rel="noopener noreferrer" className="menubar-extra">
            GitHub
          </a>
          <a href="mailto:jadenwatsond@gmail.com" className="menubar-extra">
            Email
          </a>
        </nav>
        <div className="menubar-status">
          {macApps.map(({ id, name, Icon }) => (
            <button
              key={id}
              type="button"
              className="menubar-item"
              data-app={id}
              aria-label={name}
              title={name}
              aria-pressed={app === id && (hero || floating)}
              onClick={() => open(id)}
            >
              <Icon />
            </button>
          ))}
          <ThemeToggle />
          <Clock />
        </div>
        {floating && !hero && (
          <div className="menubar-panel">
            <OpenPanel id={app} />
          </div>
        )}
      </div>
    </header>
  );
}
