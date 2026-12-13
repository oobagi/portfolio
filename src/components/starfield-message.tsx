const stars = [
  "            *              .        ",
  "     .                *             ",
  "                 .            *     ",
  "        *                           ",
  " .                                * ",
  "                           *        ",
  "       *            .               ",
  "              *               .     ",
  "     .              *              .",
].join("\n");

export function StarfieldMessage({ message }: { message: string }) {
  return (
    <div className="starfield">
      <svg
        className="message-birds"
        aria-hidden="true"
        viewBox="0 0 480 248"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M54 46q9 -1 15 6q5 -10 18 -11M103 24q6 0 9 5q3 -6 11 -6M119 68q5 0 9 4q3 -5 10 -6" />
        <path d="M352 209q9 0 14 7q6 -9 17 -10M398 184q5 -1 9 3q4 -6 11 -6" />
      </svg>
      <pre className="message-stars" aria-hidden="true">
        {stars}
      </pre>
      <h1>{message}</h1>
    </div>
  );
}
