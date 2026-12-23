"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { desktop, macApps, OpenPanel } from "@/components/mac/apps";

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const { app } = desktop.use();
  const current = macApps.find((item) => item.id === app)!;

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    // Once the panel's top is gone, the menu bar opens apps on its own.
    const observer = new IntersectionObserver(([entry]) => {
      desktop.set({ hero: entry.isIntersecting, floating: false });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      desktop.set({ hero: false });
    };
  }, []);

  return (
    <section className="hero">
      <div className="hero-sky" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-intro">
          <h1>I&apos;m Jaden. I design and build apps for the Mac, the web, and phones.</h1>
          <p>
            I just finished my computer science degree at CSU Chico, and
            I&apos;m looking for a product developer role.{" "}
            <a href="mailto:jadenwatsond@gmail.com">Let&apos;s talk</a>.
          </p>
        </div>
        <ul className="hero-apps">
          {macApps.toReversed().map(({ id, name, description, url }) => (
            <li key={id} data-open={app === id || undefined}>
              <button type="button" aria-pressed={app === id} onClick={() => desktop.set({ app: id })}>
                <strong>{name}</strong>
                <span>{description}</span>
              </button>
              {url && (
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${name} on GitHub`}>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="hero-current">
          {current.description}
          {current.url && (
            <a href={current.url} target="_blank" rel="noopener noreferrer" aria-label={`${current.name} on GitHub`}>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </p>
        <div className="hero-panel">
          <div ref={stage} className="hero-marker" />
          <OpenPanel id={app} />
        </div>
      </div>
    </section>
  );
}
