"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp } from "lucide-react";
import { badge, fullDate, readEvent, regularEvents, type LibraryEvent } from "./cottonwood-events";
import "./cottonwood.css";

const ideas = [
  "Add Lego Club on Friday at 4",
  "Add a book sale on Saturday at 11",
  "Add Movie Night on Monday at 5",
];

/** Ask ChatGPT for an event, approve it, and it's on the library's website. */
export function CottonwoodPanel() {
  /** Empty until the page is running, because the dates depend on today. */
  const [events, setEvents] = useState<LibraryEvent[]>([]);
  const [request, setRequest] = useState("");
  const [asked, setAsked] = useState("");
  const [draft, setDraft] = useState<LibraryEvent | null>(null);
  const [posted, setPosted] = useState<LibraryEvent | null>(null);
  const [turn, setTurn] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const idea = ideas[turn % ideas.length];

  useEffect(() => setEvents(regularEvents(new Date())), []);

  // Show the new event, without moving the page.
  useEffect(() => {
    const list = track.current;
    const card = list?.querySelector<HTMLElement>("[data-new]");
    if (list && card) list.scrollTo({ left: card.offsetLeft - list.offsetLeft - 16, behavior: "smooth" });
  }, [posted]);

  function send() {
    const text = request.trim() || idea;
    setAsked(text);
    setDraft(readEvent(text, new Date(), turn));
    setPosted(null);
    setTurn(turn + 1);
    setRequest("");
  }

  function post(event: LibraryEvent) {
    setEvents([...events, event].sort((a, b) => a.date.getTime() - b.date.getTime()));
    setPosted(event);
    setDraft(null);
  }

  return (
    <div className="cottonwood">
      <div className="cottonwood-site">
        <h3>Upcoming events</h3>
        <ul ref={track} tabIndex={0} aria-label="Upcoming events">
          {events.map((event) => (
            <li key={`${event.title}-${event.date.getTime()}`} data-new={event === posted || undefined}>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={event.photo} alt="" loading="lazy" width={400} height={300} />
                <span>{badge(event.date)}</span>
              </div>
              <strong>
                {event.title} <ArrowRight aria-hidden="true" />
              </strong>
            </li>
          ))}
        </ul>
      </div>
      <div className="cottonwood-chat">
        <div className="cottonwood-thread" aria-live="polite">
          {asked ? <p className="cottonwood-asked">{asked}</p> : <p>What should I add to the website?</p>}
          {draft && (
            <div className="cottonwood-draft">
              <p>
                <strong>{draft.title}</strong>
                {fullDate(draft.date)}
              </p>
              <button type="button" onClick={() => post(draft)}>
                Post it
              </button>
            </div>
          )}
          {posted && <p>{posted.title} is on the website.</p>}
          {asked && !draft && !posted && <p>What&apos;s the event called?</p>}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <input
            type="text"
            value={request}
            placeholder={idea}
            aria-label="Ask ChatGPT to add an event"
            autoComplete="off"
            enterKeyHint="send"
            onChange={(event) => setRequest(event.target.value)}
          />
          <button type="submit" aria-label={request.trim() ? "Send" : `Send "${idea}"`}>
            <ArrowUp aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
