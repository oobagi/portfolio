"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { themes, type NotebookTheme } from "./notebook-themes";
import "./notebook.css";

type Type = "p" | "h1" | "h2" | "h3" | "ul" | "ol" | "cx" | "cd" | "qt" | "hr";

interface Block {
  id: number;
  type: Type;
  text: string;
  done?: boolean;
}

// The block menu, in Notebook's own order.
const types: { type: Type; icon: string; label: string }[] = [
  { type: "p", icon: "¶", label: "Paragraph" },
  { type: "h1", icon: "H1", label: "Heading 1" },
  { type: "h2", icon: "H2", label: "Heading 2" },
  { type: "h3", icon: "H3", label: "Heading 3" },
  { type: "ul", icon: "•", label: "Bullet List" },
  { type: "ol", icon: "1.", label: "Numbered List" },
  { type: "cx", icon: "☐", label: "Checklist" },
  { type: "cd", icon: "``", label: "Code Block" },
  { type: "qt", icon: ">", label: "Quote" },
  { type: "hr", icon: "—", label: "Divider" },
];

const note: Block[] = [
  { id: 1, type: "h2", text: "Tokyo in October" },
  { id: 2, type: "ul", text: "Shibuya crossing at night" },
  { id: 3, type: "ul", text: "Day trip to Kamakura" },
  { id: 4, type: "p", text: "" },
  { id: 5, type: "h3", text: "Logistics" },
  { id: 6, type: "cx", text: "Book flights", done: true },
  { id: 7, type: "cx", text: "Reserve hotel in Shinjuku" },
  { id: 8, type: "cx", text: "Renew passport" },
  { id: 9, type: "p", text: "" },
  { id: 10, type: "qt", text: "Cash is still king in a lot of places." },
  { id: 11, type: "p", text: "" },
];

const isList = (type: Type) => type === "ul" || type === "ol" || type === "cx";

function marker(blocks: Block[], index: number, theme: NotebookTheme) {
  const { type, done } = blocks[index];
  if (type === "ul") return theme.bullet;
  if (type === "cx") return done ? theme.checked : theme.unchecked;
  if (type === "qt") return theme.quote;
  if (type !== "ol") return "";
  let number = 1;
  while (blocks[index - number]?.type === "ol") number++;
  return theme.number(number);
}

/** Notebook's editor: type, press Enter for a new block, or / to pick a kind. */
export function NotebookPanel() {
  const [blocks, setBlocks] = useState(note);
  const [active, setActive] = useState<number | null>(null);
  const [menu, setMenu] = useState<{ filter: string; index: number } | null>(null);
  const [themeIndex, setThemeIndex] = useState(0);
  const [modified, setModified] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const nextId = useRef(note.length + 1);
  /** Where to put the cursor once the change is on screen. */
  const cursor = useRef<{ id: number; at: number } | null>(null);
  const theme = themes[themeIndex];
  const choices = types.filter(({ label }) => label.toLowerCase().includes(menu?.filter.toLowerCase() ?? ""));

  const field = (id: number) => root.current?.querySelector<HTMLTextAreaElement>(`textarea[data-id="${id}"]`);

  useLayoutEffect(() => {
    if (!cursor.current) return;
    const { id, at } = cursor.current;
    cursor.current = null;
    const input = field(id);
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(at, at);
    // Keep the cursor in view, without moving the page.
    const page = root.current?.querySelector(".notebook-page");
    if (!input || !page) return;
    const below = input.getBoundingClientRect().bottom + 12 - page.getBoundingClientRect().bottom;
    const above = input.getBoundingClientRect().top - 12 - page.getBoundingClientRect().top;
    if (below > 0) page.scrollTop += below;
    else if (above < 0) page.scrollTop += above;
  });

  // The menu covers the bottom of the note, so keep the chosen row in it visible.
  useEffect(() => {
    const row = root.current?.querySelector<HTMLElement>('.notebook-menu [aria-selected="true"]');
    const list = row?.parentElement;
    if (!row || !list) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    const end = row.offsetTop + row.offsetHeight - list.clientHeight;
    if (end > list.scrollTop) list.scrollTop = end;
  }, [menu]);

  function edit(next: Block[], focus?: { id: number; at: number }) {
    setBlocks(next);
    setModified(true);
    if (focus) cursor.current = focus;
  }

  const update = (id: number, change: Partial<Block>, at?: number) =>
    edit(
      blocks.map((block) => (block.id === id ? { ...block, ...change } : block)),
      at === undefined ? undefined : { id, at },
    );

  function insertAfter(index: number, block: Omit<Block, "id">, before = blocks) {
    const id = nextId.current++;
    edit([...before.slice(0, index + 1), { ...block, id }, ...before.slice(index + 1)], { id, at: 0 });
  }

  /** Makes a block for each line, for pasted text and for phone keyboards. */
  function split(index: number, text: string) {
    const [first, ...rest] = text.split("\n");
    const added = rest.map((line) => ({ ...blocks[index], id: nextId.current++, text: line, done: false }));
    edit(
      [...blocks.slice(0, index), { ...blocks[index], text: first }, ...added, ...blocks.slice(index + 1)],
      { id: added[added.length - 1].id, at: 0 },
    );
  }

  function choose(type: Type) {
    const index = blocks.findIndex(({ id }) => id === active);
    setMenu(null);
    if (index === -1) return;
    const changed = blocks.map((block, item) => (item === index ? { ...block, type, done: false } : block));
    if (type === "hr") insertAfter(index, { type: "p", text: "" }, changed);
    else edit(changed, { id: blocks[index].id, at: blocks[index].text.length });
  }

  function openMenu() {
    let index = blocks.findIndex(({ id }) => id === active);
    if (index === -1) index = blocks.length - 1;
    setActive(blocks[index].id);
    cursor.current = { id: blocks[index].id, at: blocks[index].text.length };
    setMenu(menu ? null : { filter: "", index: 0 });
  }

  function onMenuKey(event: KeyboardEvent) {
    if (!menu) return;
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) setMenu({ ...menu, index: (menu.index + move + choices.length) % Math.max(1, choices.length) });
    else if (event.key === "Enter") {
      if (choices[menu.index]) choose(choices[menu.index].type);
    } else if (event.key === "Escape" || (event.key === "Backspace" && !menu.filter)) setMenu(null);
    else if (event.key === "Backspace") setMenu({ filter: menu.filter.slice(0, -1), index: 0 });
    else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey)
      setMenu({ filter: menu.filter + event.key, index: 0 });
    else return;
    event.preventDefault();
  }

  function onKey(event: KeyboardEvent<HTMLTextAreaElement>, index: number) {
    if (event.nativeEvent.isComposing) return;
    if (menu) return onMenuKey(event);
    const block = blocks[index];
    const { selectionStart: start, selectionEnd: end } = event.currentTarget;
    const last = block.text.length;

    if (event.key === "/" && start === 0 && end === 0) {
      setMenu({ filter: "", index: 0 });
    } else if (event.key === "Enter" && block.type !== "cd") {
      if (isList(block.type) && !block.text) update(block.id, { type: "p" }, 0);
      else {
        const type = isList(block.type) || block.type === "qt" ? block.type : "p";
        const kept = blocks.map((item) =>
          item === block ? { ...block, text: block.text.slice(0, start) } : item,
        );
        insertAfter(index, { type, text: block.text.slice(end) }, kept);
      }
    } else if (event.key === "Backspace" && start === 0 && end === 0) {
      const previous = blocks[index - 1];
      if (block.type !== "p") update(block.id, { type: "p" }, 0);
      else if (previous?.type === "hr")
        edit(
          blocks.filter((item) => item !== previous),
          { id: block.id, at: 0 },
        );
      else if (previous) {
        edit(
          blocks
            .filter((item) => item !== block)
            .map((item) => (item === previous ? { ...previous, text: previous.text + block.text } : item)),
          { id: previous.id, at: previous.text.length },
        );
      }
    } else if ((event.key === "ArrowUp" && start === 0) || (event.key === "ArrowDown" && end === last)) {
      const step = event.key === "ArrowUp" ? -1 : 1;
      let next = index + step;
      while (blocks[next]?.type === "hr") next += step;
      if (!blocks[next]) return;
      cursor.current = { id: blocks[next].id, at: step === 1 ? 0 : blocks[next].text.length };
      setActive(blocks[next].id);
    } else return;
    event.preventDefault();
  }

  return (
    <div
      className="notebook"
      ref={root}
      style={
        {
          "--nb-accent": theme.accent,
          "--nb-muted": theme.muted,
          "--nb-border": theme.border,
        } as CSSProperties
      }
    >
      <div className="notebook-title">
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        personal › Travel 2026
      </div>
      <div className="notebook-page">
        {blocks.map((block, index) => (
          <div
            key={block.id}
            className="notebook-block"
            data-type={block.type}
            data-active={block.id === active || undefined}
          >
            <span className="notebook-gutter" aria-hidden="true">
              {block.type}
            </span>
            {block.type === "hr" ? (
              <span className="notebook-rule" aria-hidden="true">
                {theme.divider.repeat(80)}
              </span>
            ) : (
              <>
                {block.type === "cx" ? (
                  <button
                    type="button"
                    role="checkbox"
                    className="notebook-marker"
                    aria-checked={Boolean(block.done)}
                    aria-label={block.text || "Empty item"}
                    onClick={() => update(block.id, { done: !block.done })}
                  >
                    {marker(blocks, index, theme)}
                  </button>
                ) : (
                  (isList(block.type) || block.type === "qt") && (
                    <span className="notebook-marker" aria-hidden="true">
                      {marker(blocks, index, theme)}
                    </span>
                  )
                )}
                {/* The copy underneath gives the field its height. */}
                <div className="notebook-text" data-done={block.done || undefined}>
                  <span aria-hidden="true">{block.text}&#8203;</span>
                  <textarea
                    data-id={block.id}
                    rows={1}
                    value={block.text}
                    aria-label={types.find(({ type }) => type === block.type)?.label}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="sentences"
                    onFocus={() => setActive(block.id)}
                    onBlur={() => setMenu(null)}
                    onKeyDown={(event) => onKey(event, index)}
                    onChange={(event) => {
                      if (menu) return;
                      const text = event.target.value;
                      if (text === `/${block.text}`) setMenu({ filter: "", index: 0 });
                      else if (text.includes("\n") && block.type !== "cd") split(index, text);
                      else update(block.id, { text });
                    }}
                  />
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      {menu && (
        <div className="notebook-menu">
          <p>/ {menu.filter || <span>type to filter...</span>}</p>
          <div role="listbox" aria-label="Blocks">
            {choices.length === 0 && <span>No matches</span>}
            {choices.map(({ type, icon, label }, item) => (
              <div
                key={type}
                role="option"
                aria-selected={item === menu.index}
                // Keeps the cursor in the note.
                onPointerDown={(event) => event.preventDefault()}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(type)}
              >
                <span>{icon}</span> {label}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="notebook-status">
        <span>{modified && "[modified]"}</span>
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={openMenu}>
          / blocks
        </button>
        <button
          type="button"
          aria-label={`Theme: ${theme.name}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setThemeIndex((themeIndex + 1) % themes.length)}
        >
          t {theme.name}
        </button>
      </div>
    </div>
  );
}
