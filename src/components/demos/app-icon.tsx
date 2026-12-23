"use client";

import { useState } from "react";
import "./app-icon.css";

// A made-up app, so there is something to switch.
const icons = [
  { name: "Default", id: null, sky: "#2f6df6", sun: "#ffffff", sea: "#1d4fc4" },
  { name: "Sunset", id: "sunset", sky: "#ff7a45", sun: "#ffe08a", sea: "#c43d5c" },
  { name: "Night", id: "night", sky: "#1b1d3a", sun: "#e8ebff", sea: "#0d0e20" },
  { name: "Mint", id: "mint", sky: "#7fdcc0", sun: "#ffffff", sea: "#2f9d83" },
];

type Icon = (typeof icons)[number];

function Artwork({ icon }: { icon: Icon }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <rect width="60" height="60" rx="13.5" fill={icon.sky} />
      <circle cx="30" cy="31" r="12" fill={icon.sun} />
      <path d="M0 37c7 0 8 4 15 4s8-4 15-4 8 4 15 4 8-4 15-4v9.5A13.5 13.5 0 0 1 46.5 60h-33A13.5 13.5 0 0 1 0 46.5Z" fill={icon.sea} />
    </svg>
  );
}

export function AppIconDemo() {
  const [selected, setSelected] = useState(icons[1]);
  const [alert, setAlert] = useState(false);

  return (
    <div className="stage switcher">
      <div className="switcher-home">
        <Artwork icon={selected} />
        <span>Tides</span>
      </div>
      <div className="switcher-options" role="group" aria-label="App icon">
        {icons.map((icon) => (
          <button
            key={icon.name}
            type="button"
            aria-pressed={selected === icon}
            onClick={() => {
              if (icon === selected) return;
              setSelected(icon);
              setAlert(true);
            }}
          >
            <Artwork icon={icon} />
            {icon.name}
          </button>
        ))}
      </div>
      <code>
        await setAppIcon({selected.id ? `"${selected.id}"` : "null"});
      </code>
      {alert && (
        <div className="switcher-alert" role="alertdialog" aria-label="Icon changed">
          <Artwork icon={selected} />
          <p>You have changed the icon for “Tides”.</p>
          <button type="button" autoFocus onClick={() => setAlert(false)}>
            OK
          </button>
        </div>
      )}
    </div>
  );
}
