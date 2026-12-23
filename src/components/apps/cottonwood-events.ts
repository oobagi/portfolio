export interface LibraryEvent {
  title: string;
  photo: string;
  /** In order of time. */
  date: Date;
}

const photo = (name: string) => `/projects/demos/library-${name}.webp`;

const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Photos for new events, used in turn. */
const spare = [photo("shelves"), photo("tables"), photo("exterior")];

function at(day: Date, add: number, hour: number, minute = 0) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + add, hour, minute);
}

/** The next time a program meets on the third weekday of a month. */
function third(now: Date, weekday: number, hour: number, minute = 0) {
  for (let month = now.getMonth(); ; month++) {
    const first = new Date(now.getFullYear(), month, 1);
    const day = 15 + ((weekday - first.getDay() + 7) % 7);
    const date = new Date(now.getFullYear(), month, day, hour, minute);
    if (date > now) return date;
  }
}

/** The library's regular programs, with their next dates. */
export function regularEvents(now: Date): LibraryEvent[] {
  let storyTime = at(now, (3 - now.getDay() + 7) % 7, 11, 30);
  if (storyTime < now) storyTime = at(storyTime, 7, 11, 30);
  return [
    { title: "Story Time", photo: photo("story-time"), date: storyTime },
    { title: "Main Street Readers", photo: photo("main-street-readers"), date: third(now, 2, 14, 30) },
    { title: "Book Club", photo: photo("book-club"), date: third(now, 4, 13) },
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Reads an event out of a request like "Add Lego Club on Friday at 4". */
export function readEvent(request: string, now: Date, turn: number): LibraryEvent | null {
  let rest = ` ${request.trim().replace(/[.!?]+$/, "")} `;
  const take = (pattern: RegExp) => {
    const match = rest.match(pattern);
    if (match) rest = rest.replace(match[0], " ");
    return match;
  };

  let hour = 16;
  let minute = 0;
  const time =
    take(/\s(?:at|from)\s+(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?(?=\s)/i) ??
    take(/\s(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?(?=\s)/i);
  if (time) {
    hour = Number(time[1]) % 24;
    minute = Math.min(59, Number(time[2] ?? 0));
    const half = time[3]?.toLowerCase();
    // With no a.m. or p.m., assume a time the library could be open.
    if (half === "p" ? hour < 12 : !half && hour < 8) hour += 12;
    if (half === "a" && hour === 12) hour = 0;
  } else if (take(/\s(?:at\s+)?noon(?=\s)/i)) hour = 12;

  let date = at(now, (5 - now.getDay() + 7) % 7 || 7, hour, minute);
  const dated = take(
    new RegExp(`\\s(?:on\\s+)?(${months.join("|")})[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?=[\\s,])`, "i"),
  );
  if (dated) {
    const month = months.indexOf(dated[1].toLowerCase());
    date = new Date(now.getFullYear(), month, Number(dated[2]), hour, minute);
    if (date < now) date = new Date(now.getFullYear() + 1, month, Number(dated[2]), hour, minute);
  } else {
    const named = take(
      new RegExp(`\\s(?:on\\s+)?(next\\s+|this\\s+)?(${weekdays.join("|")})s?(?=[\\s,])`, "i"),
    );
    if (named) {
      const until = (weekdays.indexOf(named[2].toLowerCase()) - now.getDay() + 7) % 7;
      date = at(now, until, hour, minute);
      if (date < now) date = at(date, 7, hour, minute);
    } else if (take(/\stomorrow(?=\s)/i)) date = at(now, 1, hour, minute);
    else if (take(/\s(?:today|tonight)(?=\s)/i)) date = at(now, 0, hour, minute);
  }

  const title = rest
    .replace(
      /^\s*(?:please\s+)?(?:can you\s+)?(?:add|post|create|schedule|make|put up|we're having|there's)\s+/i,
      "",
    )
    .replace(/^\s*(?:an?|the|our)\s+/i, "")
    .replace(/[\s,]+/g, " ")
    .trim()
    .slice(0, 40);
  if (!/[a-z]/i.test(title)) return null;
  return {
    title: title.replace(/(^|\s)([a-z])/g, (_, space, letter) => space + letter.toUpperCase()),
    photo: spare[turn % spare.length],
    date,
  };
}

const time = (date: Date) =>
  date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: date.getMinutes() ? "2-digit" : undefined })
    .replace("AM", "a.m.")
    .replace("PM", "p.m.");

/** "Jan 19 · 2:30 p.m." */
export const badge = (date: Date) =>
  `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${time(date)}`;

/** "Friday, January 8 at 4 p.m." */
export const fullDate = (date: Date) =>
  `${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} at ${time(date)}`;
