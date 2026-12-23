"use client";

import { Moon, Sun } from "lucide-react";

function toggle() {
  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
}

/** CSS picks the icon, so it's right before React loads. */
export function ThemeToggle() {
  return (
    <button type="button" onClick={toggle} className="theme-toggle" aria-label="Switch between light and dark">
      <Moon size={17} aria-hidden="true" />
      <Sun size={17} aria-hidden="true" />
    </button>
  );
}
