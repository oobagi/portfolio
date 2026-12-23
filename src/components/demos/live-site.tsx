"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import "./live-site.css";

interface LiveSiteProps {
  name: string;
  url: string;
  /** Captures of the site at the two sizes it's shown at. */
  poster: string;
  posterPhone: string;
  /** Height of the frame, for a site 1280 wide (390 on phones). */
  height: number;
  heightPhone: number;
}

/**
 * A capture of the site that turns into the real one when it's pressed. The
 * site only loads then, and never takes over scrolling before that.
 */
export function LiveSite({ name, url, poster, posterPhone, height, heightPhone }: LiveSiteProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const host = new URL(url).hostname.replace("www.", "");

  // The site keeps its real layout width and is scaled to fit the frame.
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      setScale(width / (width < 600 ? 390 : 1280));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function close() {
    setLive(false);
    setLoaded(false);
  }

  return (
    <div
      className="live-site"
      data-live={live || undefined}
      style={
        {
          "--ratio": `1280 / ${height}`,
          "--ratio-phone": `390 / ${heightPhone}`,
          "--scale": scale,
        } as CSSProperties
      }
    >
      <div className="live-site-bar">
        <span className="live-site-host">{host}</span>
        <button type="button" className="live-site-toggle" onClick={live ? close : () => setLive(true)}>
          {live ? "Close" : "Use the live site"}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${host} in a new tab`}>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <div className="live-site-frame" ref={frame}>
        <Image className="live-site-poster" src={poster} alt={`The ${name} website`} width={2560} height={height * 2} />
        <Image className="live-site-poster live-site-poster-phone" src={posterPhone} alt={`The ${name} website`} width={780} height={heightPhone * 2} />
        {live ? (
          <iframe
            src={url}
            title={`${name} website`}
            data-loaded={loaded || undefined}
            onLoad={() => setLoaded(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="live-site-start" onClick={() => setLive(true)} />
        )}
        {live && !loaded && <span className="live-site-loading">Loading…</span>}
      </div>
    </div>
  );
}
