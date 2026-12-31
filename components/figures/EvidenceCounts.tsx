const SIDE = 160;
const n = (v: number) => Math.round(v * 100) / 100;

/** `count` dots in rows of `columns`, filling the same square whatever the count. */
function Dots({ count, columns }: { count: number; columns: number }) {
  const cell = SIDE / columns;
  const at = (i: number) => n((i + 0.5) * cell);
  const path = Array.from(
    { length: count },
    (_, i) => `M${at(i % columns)} ${at(Math.floor(i / columns))}h0`,
  ).join("");
  return (
    <svg viewBox={`0 0 ${SIDE} ${SIDE}`} aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth={n(cell * (count > 1 ? 0.74 : 0.94))}
        strokeLinecap="round"
      />
    </svg>
  );
}

const STEPS = [
  { count: 256, columns: 16, words: "pieces of evidence, each met, partly met or not met" },
  { count: 106, columns: 11, words: "ratings, on up to nine criteria for each area" },
  { count: 13, columns: 4, words: "areas of work, each with its own level from 0 to 5" },
  { count: 1, columns: 1, words: "level for the agency, held back by its weakest core area" },
];

/** What a level is made of. Every dot is counted, so the picture is the arithmetic. */
export function EvidenceCounts() {
  return (
    <figure>
      <ol className="counts">
        {STEPS.map((s) => (
          <li key={s.count}>
            <Dots {...s} />
            <b>{s.count}</b> {s.words}
          </li>
        ))}
      </ol>
    </figure>
  );
}
