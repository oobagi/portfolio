"use client";

import { useEffect, useRef } from "react";

export function SiteTexture() {
  const sky = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = sky.current;
    if (!element) return;

    const scrollSky = () => {
      const offset = -Math.max(0, window.scrollY) * 0.08;
      element.style.setProperty("--sky-offset", `${offset}px`);
    };

    const hide = () => element.removeAttribute("data-visible");
    const reveal = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        hide();
        return;
      }

      const { clientX: x, clientY: y } = event;
      element.style.setProperty("--cursor", `${x}px ${y}px`);
      element.setAttribute("data-visible", "");
    };

    scrollSky();
    window.addEventListener("scroll", scrollSky, { passive: true });
    window.addEventListener("pointermove", reveal);
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("scroll", scrollSky);
      window.removeEventListener("pointermove", reveal);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <div ref={sky} className="site-sky" aria-hidden="true">
      <span className="shooting-star" />
    </div>
  );
}
