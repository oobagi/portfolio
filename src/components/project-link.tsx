"use client";

import { useEffect, useState, type ComponentPropsWithoutRef } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const follow = { stiffness: 420, damping: 36, mass: 0.6 };
const gap = 22;
const inset = 12;

function previewSize() {
  const width = Math.min(
    320,
    window.innerWidth - 2 * inset,
    (window.innerHeight - 2 * inset) * 1.5,
  );
  return { width, height: Math.round(width / 1.5) };
}

// Flip across the pointer near an edge. On narrow screens neither side may fit.
function position(pointer: number, size: number, viewport: number) {
  if (pointer + gap + size <= viewport - inset) return pointer + gap;
  return Math.max(inset, pointer - gap - size);
}

type ProjectLinkProps = ComponentPropsWithoutRef<"a"> & { image: string };

export function ProjectLink({ image, ...props }: ProjectLinkProps) {
  const [size, setSize] = useState<ReturnType<typeof previewSize> | null>(null);
  const reducedMotion = useReducedMotion();
  const x = useSpring(0, follow);
  const y = useSpring(0, follow);
  const tilt = useTransform(useVelocity(x), [-1600, 1600], [-7, 7]);

  function show(clientX: number, clientY: number) {
    const next = previewSize();
    x.jump(position(clientX, next.width, window.innerWidth));
    y.jump(position(clientY, next.height, window.innerHeight));
    setSize(next);
  }

  useEffect(() => {
    if (!size) return;
    const close = () => setSize(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("blur", close);
    };
  }, [size]);

  return (
    <>
      <a
        {...props}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") show(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (!size || reducedMotion || event.pointerType !== "mouse") return;
          x.set(position(event.clientX, size.width, window.innerWidth));
          y.set(position(event.clientY, size.height, window.innerHeight));
        }}
        onPointerLeave={() => setSize(null)}
        onPointerCancel={() => setSize(null)}
        onFocus={(event) => {
          if (!event.currentTarget.matches(":focus-visible")) return;
          const rect = event.currentTarget.getBoundingClientRect();
          show(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }}
        onBlur={() => setSize(null)}
      />
      <AnimatePresence>
        {size && (
          <motion.img
            src={image}
            width={size.width}
            height={size.height}
            alt=""
            className="project-preview"
            style={{ x, y, rotate: reducedMotion ? 0 : tilt }}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, scale: 0.6, filter: "blur(6px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.75, filter: "blur(4px)" }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 28 }
            }
          />
        )}
      </AnimatePresence>
    </>
  );
}
