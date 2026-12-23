"use client";

import type { ComponentType } from "react";
import { createStore } from "@/lib/store";
import { CappuccinoIcon, CappuccinoPanel } from "./cappuccino";
import { HeadroomIcon, HeadroomPanel } from "./headroom";
import { MixyIcon } from "./icons";
import { mixy, MixyPanel } from "./mixy";
import "./mac.css";

function MixyMenuIcon() {
  const { master } = mixy.use();
  // Faded while everything is muted, like the real one.
  return <MixyIcon opacity={master === 0 ? 0.4 : 1} />;
}

export type MacAppId = "cappuccino" | "headroom" | "mixy";

interface MacApp {
  id: MacAppId;
  name: string;
  description: string;
  /** Left out until the repository is public. */
  url?: string;
  Icon: ComponentType;
  Panel: ComponentType;
}

/** In menu bar order, left to right. */
export const macApps: MacApp[] = [
  {
    id: "cappuccino",
    name: "Cappuccino",
    description: "Keeps your Mac awake",
    Icon: CappuccinoIcon,
    Panel: CappuccinoPanel,
  },
  {
    id: "headroom",
    name: "Headroom",
    description: "Shows what's slowing your Mac down",
    Icon: HeadroomIcon,
    Panel: HeadroomPanel,
  },
  {
    id: "mixy",
    name: "Mixy",
    description: "Gives every app its own volume",
    url: "https://github.com/oobagi/mixy-macos",
    Icon: MixyMenuIcon,
    Panel: MixyPanel,
  },
];

interface DesktopState {
  app: MacAppId;
  /** The panel is open under the menu bar, away from the hero. */
  floating: boolean;
  /** The hero is on screen, so its own panel shows the open app. */
  hero: boolean;
}

export const desktop = createStore<DesktopState>({
  app: "headroom",
  floating: false,
  hero: false,
});

export function OpenPanel({ id }: { id: MacAppId }) {
  const app = macApps.find((item) => item.id === id);
  if (!app) return null;
  return (
    <div className="mac-window" data-app={id} key={id}>
      <app.Panel />
    </div>
  );
}
