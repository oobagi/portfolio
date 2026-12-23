"use client";

import { useEffect, useState } from "react";
import { ArrowUp, RefreshCw } from "lucide-react";
import { another, ask, days, meals, slots, week } from "./callie-week";
import "./callie.css";

const ideas = ["Tacos for dinner", "No meat today", "Swap breakfast", "Curry on Friday", "Surprise me"];

const macros = [
  ["Carbs", "carbs"],
  ["Protein", "protein"],
  ["Fat", "fat"],
] as const;

/** Callie's planner on a phone: pick a day, then ask it to change the meals. */
export function CalliePanel() {
  const [plan, setPlan] = useState(week);
  const [day, setDay] = useState(2);
  /** Dates for this week. Empty until the page is running. */
  const [dates, setDates] = useState<number[]>([]);
  const [request, setRequest] = useState("");
  const [idea, setIdea] = useState(0);
  const [say, setSay] = useState("Ask me to change a meal.");
  const today = plan[day].map((index) => meals[index]);
  const total = (key: "calories" | "carbs" | "protein" | "fat") =>
    today.reduce((sum, meal) => sum + meal[key], 0);

  useEffect(() => {
    const now = new Date();
    const weekday = (now.getDay() + 6) % 7;
    setDay(weekday);
    setDates(
      days.map((_, index) =>
        new Date(now.getFullYear(), now.getMonth(), now.getDate() - weekday + index).getDate(),
      ),
    );
  }, []);

  function change(next: number, list: number[]) {
    setPlan(plan.map((old, index) => (index === next ? list : old)));
  }

  function send() {
    const answer = ask(request.trim() || ideas[idea], plan, day);
    change(answer.day, answer.meals);
    setDay(answer.day);
    setSay(answer.say);
    if (!request.trim()) setIdea((idea + 1) % ideas.length);
    setRequest("");
  }

  function swap(slot: number) {
    const next = [...plan[day]];
    next[slot] = another(next, slot);
    change(day, next);
    setSay(`How about ${meals[next[slot]].name.toLowerCase()}?`);
  }

  return (
    <div className="callie">
      <div className="callie-week" role="group" aria-label="Day">
        {days.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={index === day}
            onClick={() => setDay(index)}
          >
            <span>{name.slice(0, 3)}</span>
            <strong>{dates[index] ?? "\u00a0"}</strong>
          </button>
        ))}
      </div>
      <div className="callie-says">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/projects/callie-icon.png" alt="Callie" width={40} height={34} />
        <p aria-live="polite">{say}</p>
      </div>
      <ul>
        {today.map((meal, slot) => (
          <li key={slots[slot]}>
            <button type="button" aria-label={`Swap ${meal.name}`} onClick={() => swap(slot)}>
              <i key={meal.name} style={{ backgroundPositionX: `${(meal.photo / 9) * 100}%` }} />
              <span>
                <small>{slots[slot]}</small>
                {meal.name}
              </span>
              <RefreshCw aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="callie-nutrition">
        <p>
          <strong>{total("calories").toLocaleString("en-US")} kcal</strong>
          {macros.map(([name, key]) => (
            <span key={key} data-macro={key}>
              {name} {total(key)}g
            </span>
          ))}
        </p>
        <div aria-hidden="true">
          {macros.map(([, key]) => (
            <i key={key} data-macro={key} style={{ flexGrow: total(key) * (key === "fat" ? 9 : 4) }} />
          ))}
        </div>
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
          placeholder={ideas[idea]}
          aria-label="Ask Callie to change a meal"
          autoComplete="off"
          enterKeyHint="send"
          onChange={(event) => setRequest(event.target.value)}
        />
        <button type="submit" aria-label={request.trim() ? "Send" : `Send "${ideas[idea]}"`}>
          <ArrowUp aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
