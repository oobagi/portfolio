import type { AppGlyph } from "./icons";

// Everything here is made up.

export type Pressure = "normal" | "warning" | "critical";
export type Span = "1H" | "24H";

export interface Sample {
  minutesAgo: number;
  swap: number;
  pressure: Pressure;
}

export interface Part {
  name: string;
  gb: number;
  canStop?: boolean;
}

export interface Group {
  name: string;
  glyph: AppGlyph;
  color: string;
  cpu: number;
  parts: Part[];
}

export const highGB = 10;
export const criticalGB = 20;

const curves: Record<Span, { minutes: number; points: number[] }> = {
  "1H": { minutes: 60, points: [7.2, 7.4, 7.3, 8.8, 9.4, 11.8, 13.6, 14.2, 16.9, 21.4, 22.6, 21.8, 17.2, 14.8, 14.1, 13.4] },
  "24H": { minutes: 1440, points: [3.1, 2.6, 2.2, 2.2, 2.1, 4.4, 8.7, 12.5, 11.2, 9.1, 14.3, 18.8, 23.1, 19.4, 12.2, 9.6, 11.4, 13.4] },
};

export function series(span: Span): Sample[] {
  const { minutes, points } = curves[span];
  const count = 120;
  return Array.from({ length: count + 1 }, (_, index) => {
    const at = (index / count) * (points.length - 1);
    const from = Math.min(points.length - 2, Math.floor(at));
    const wobble = index === count ? 0 : Math.sin(index * 2.3) * 0.16 + Math.sin(index * 0.9) * 0.14;
    const swap = points[from] + (points[from + 1] - points[from]) * (at - from) + wobble;
    return {
      minutesAgo: minutes * (1 - index / count),
      swap,
      pressure: swap > criticalGB ? "critical" : swap > 13 ? "warning" : "normal",
    };
  });
}

export const groups: Group[] = [
  {
    name: "Simulators",
    glyph: "phone",
    color: "#338ced",
    cpu: 0.24,
    parts: [
      { name: "iPhone 18 Pro", gb: 2.6, canStop: true },
      { name: "iPad Air", gb: 1.7, canStop: true },
    ],
  },
  {
    name: "Browser",
    glyph: "browser",
    color: "#f2762e",
    cpu: 0.09,
    parts: [
      { name: "Tabs ×18", gb: 2.1 },
      { name: "Extensions ×4", gb: 0.5 },
      { name: "Graphics", gb: 0.4 },
      { name: "Browser", gb: 0.3 },
    ],
  },
  {
    name: "Docker",
    glyph: "box",
    color: "#257de0",
    cpu: 0.03,
    parts: [
      { name: "Virtual machine", gb: 1.5 },
      { name: "database", gb: 0.7, canStop: true },
      { name: "search", gb: 0.45, canStop: true },
      { name: "queue", gb: 0.25, canStop: true },
    ],
  },
  {
    name: "macOS",
    glyph: "grid",
    color: "#8e8e93",
    cpu: 0.06,
    parts: [
      { name: "System services", gb: 1.4 },
      { name: "Window Server", gb: 0.7 },
      { name: "Spotlight", gb: 0.3 },
    ],
  },
  {
    name: "Editor",
    glyph: "code",
    color: "#9b6bf2",
    cpu: 0.12,
    parts: [
      { name: "Language servers ×3", gb: 1.1 },
      { name: "Editor", gb: 0.6 },
      { name: "Extensions ×6", gb: 0.3 },
    ],
  },
  {
    name: "Node",
    glyph: "terminal",
    color: "#5fa04e",
    cpu: 0.17,
    parts: [
      { name: "web", gb: 0.8 },
      { name: "api", gb: 0.4 },
      { name: "worker", gb: 0.2 },
    ],
  },
  {
    name: "Chat",
    glyph: "chat",
    color: "#e9b116",
    cpu: 0.02,
    parts: [
      { name: "Chat", gb: 0.5 },
      { name: "Helpers ×4", gb: 0.3 },
    ],
  },
  {
    name: "Music",
    glyph: "music",
    color: "#f0476b",
    cpu: 0.01,
    parts: [
      { name: "Music", gb: 0.35 },
      { name: "Helpers ×2", gb: 0.15 },
    ],
  },
];

export const disk = { freeGB: 148, totalGB: 494, swapFilesGB: 16 };
