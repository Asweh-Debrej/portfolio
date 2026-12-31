import { IDEAS, WORTH } from "@/lib/instruments/ideas";

const WORDS = ["Really needed", "Interested", "Neutral", "Less interested", "Not needed"];
/** The two kinds of no are few, and share a colour. */
const KINDS = [0, 1, 2, 3, 3];
const LEGEND = ["Really needed", "Interested", "Neutral", "Less or not"];
const MOST = Math.max(...IDEAS.map((i) => i.answers.reduce((a, b) => a + b)));

const dots = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => `M${(from + i) * 10} 5a4 4 0 1 0 8 0a4 4 0 1 0-8 0`).join(
    "",
  );

/** Seven ideas and a dot for every student who rated them. */
export function Ideas() {
  return (
    <figure className="ideas">
      <p aria-hidden="true">
        {LEGEND.map((words, kind) => (
          <span key={words} data-kind={kind}>
            {words}
          </span>
        ))}
        <span>
          <strong data-built>Built</strong>
        </span>
      </p>
      <ol>
        {IDEAS.map(({ name, score, answers, built }) => (
          <li key={name}>
            <b>{name}</b>
            <strong data-built={built}>
              <span className="sr-only">{built ? "built, average " : "average "}</span>
              {score.toFixed(2)}
            </strong>
            <svg viewBox={`0 0 ${MOST * 10 - 2} 10`} aria-hidden="true">
              {WORTH.map((w, i) => (
                <path
                  key={w}
                  data-kind={KINDS[i]}
                  d={dots(
                    answers.slice(0, i).reduce((a, b) => a + b, 0),
                    answers[i],
                  )}
                />
              ))}
            </svg>
            <span className="sr-only">
              {WORDS.map((words, i) => `${words} ${answers[i]}`).join(", ")}.
            </span>
          </li>
        ))}
      </ol>
      <figcaption>
        One dot for each answer. The average runs from −1, not needed, to 1, really needed.
      </figcaption>
    </figure>
  );
}
