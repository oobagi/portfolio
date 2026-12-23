"use client";

import { useState, type CSSProperties } from "react";
import { themes } from "./notebook-themes";
import "./notebook.css";

/** Notebook's theme picker, with the same live preview it has in the terminal. */
export function NotebookDemo() {
  const [index, setIndex] = useState(1);
  const [done, setDone] = useState([true, false]);
  const theme = themes[index];

  return (
    <div
      className="stage notebook"
      style={
        {
          "--accent-color": theme.accent,
          "--muted-color": theme.muted,
          "--border-color": theme.border,
          "--status-bg": theme.statusBg,
          "--status-fg": theme.statusFg,
        } as CSSProperties
      }
    >
      <div className="terminal">
        <div className="terminal-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>notebook</span>
        </div>
        <div className="terminal-screen">
          <div className="notebook-picker">
            <p className="notebook-heading" id="notebook-themes">
              UI Theme
            </p>
            <div className="notebook-rule" aria-hidden="true" />
            <div
              role="listbox"
              tabIndex={0}
              aria-labelledby="notebook-themes"
              aria-activedescendant={`theme-${theme.name}`}
              onKeyDown={(event) => {
                const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
                if (!move) return;
                event.preventDefault();
                setIndex((index + move + themes.length) % themes.length);
              }}
            >
              {themes.map(({ name }, item) => (
                <div
                  key={name}
                  id={`theme-${name}`}
                  role="option"
                  aria-selected={item === index}
                  onClick={() => setIndex(item)}
                >
                  {name}
                </div>
              ))}
            </div>
          </div>
          <div className="notebook-preview">
            <p className="notebook-heading" data-style={theme.heading}>
              My Notebook
            </p>
            <ul>
              <li data-marker={theme.bullet}>First item</li>
              <li data-marker={theme.bullet}>Second item</li>
            </ul>
            <ul>
              <li data-marker={theme.number(1)}>Step one</li>
              <li data-marker={theme.number(2)}>Step two</li>
            </ul>
            <div>
              {["Done task", "Pending task"].map((task, item) => (
                <button
                  key={task}
                  type="button"
                  role="checkbox"
                  aria-checked={done[item]}
                  data-marker={done[item] ? theme.checked : theme.unchecked}
                  onClick={() => setDone(done.map((value, other) => (other === item ? !value : value)))}
                >
                  {task}
                </button>
              ))}
            </div>
            <div className="notebook-code" data-align={theme.code}>
              <span>go</span>
              <code>fmt.Println()</code>
            </div>
            <p>
              <span className="notebook-quote">{theme.quote}</span> A wise quote
            </p>
            <p className="notebook-divider" aria-hidden="true">
              {theme.divider.repeat(18 / theme.divider.length)}
            </p>
            <p>
              <span className="notebook-status"> saved ✓ </span> <span className="notebook-accent">{theme.name}</span>
            </p>
          </div>
          <p className="notebook-hint">↑/↓ navigate · Enter apply · Esc cancel</p>
        </div>
      </div>
    </div>
  );
}
