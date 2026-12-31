"use client";

import {
  GRADES,
  type Grade,
  newCard,
  previews,
  replay,
  waitLabel,
} from "@/lib/instruments/scheduler";
import { remember } from "@/lib/store/instrumentStore";

/** Two pages, two letters each. Every word in the check is made of these four. */
const PAGES = [
  [
    { kana: "す", reads: "su" },
    { kana: "し", reads: "shi" },
  ],
  [
    { kana: "い", reads: "i" },
    { kana: "ぬ", reads: "nu" },
  ],
];
const QUESTIONS = [
  {
    word: "すし",
    right: "sushi",
    choices: ["shisu", "sushi", "nushi"],
    means: "You know this one from the menu.",
    page: 0,
  },
  { word: "いぬ", right: "inu", choices: ["nui", "ishi", "inu"], means: "It means dog.", page: 1 },
];
const CHECK = PAGES.length;
const REVIEW = CHECK + 1;
const TABS = [...PAGES.map((_, i) => String(i + 1)), "Check", "Review"];

/** "3d" on a button, "3 days" in a sentence. */
const UNITS: Record<string, string> = { m: "minute", h: "hour", d: "day", mo: "month", y: "year" };
const inWords = (label: string) => {
  const [, count, unit] = label.match(/([\d.]+)(\D+)/)!;
  return `${count} ${UNITS[unit]}${count === "1" ? "" : "s"}`;
};

const NAMES: Record<Grade, string> = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
const MAX_GRADES = 9;

interface Progress {
  /** The open page: the pages of the lesson, then the check, then the review. */
  page: number;
  picks: (string | null)[];
  /** Whether the check was handed in. */
  marked: boolean;
}
const useLesson = remember<Progress>("lesson", { page: 0, picks: [null, null], marked: false });
/** Grades given to the word that was learned, oldest first. */
const useGrades = remember<Grade[]>("grades", []);
const { set } = useLesson;

function Check({
  picks,
  marked,
  passed,
}: {
  picks: (string | null)[];
  marked: boolean;
  passed: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        set({ marked: true });
      }}
    >
      {QUESTIONS.map((q, i) => {
        const wrong = marked && picks[i] !== q.right;
        return (
          <fieldset key={q.word} className="lesson-question">
            <legend>
              <span className="sr-only">How do you read </span>
              <span lang="ja">{q.word}</span>
            </legend>
            <div>
              {q.choices.map((c) => (
                <label
                  key={c}
                  data-mark={marked && picks[i] === c ? (wrong ? "wrong" : "right") : undefined}
                >
                  <input
                    type="radio"
                    name={q.word}
                    checked={picks[i] === c}
                    disabled={marked}
                    onChange={() => set({ picks: picks.map((p, k) => (k === i ? c : p)) })}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
            <p aria-live="polite">
              {marked && !wrong && q.means}
              {wrong && (
                <>
                  Not yet.{" "}
                  <button type="button" className="as-link" onClick={() => set({ page: q.page })}>
                    Page {q.page + 1} has it
                  </button>
                </>
              )}
            </p>
          </fieldset>
        );
      })}
      {!marked && (
        <button type="submit" className="button" disabled={picks.includes(null)}>
          Hand in
        </button>
      )}
      {marked && !passed && (
        <button
          type="button"
          className="button"
          onClick={() =>
            set({
              marked: false,
              picks: picks.map((p, i) => (p === QUESTIONS[i].right ? p : null)),
            })
          }
        >
          Answer again
        </button>
      )}
      {passed && (
        <button type="button" className="button" onClick={() => set({ page: REVIEW })}>
          Go to the review
        </button>
      )}
    </form>
  );
}

/** The word comes back when it is about to be forgotten. The product's own scheduler decides when. */
function Review({ grades }: { grades: Grade[] }) {
  const steps = replay(grades);
  const last = steps.at(-1);
  const card = last?.card ?? newCard(0);
  const waits = previews(card, card.due);
  const history = steps.map((s) => waitLabel(s.card.due - s.at));
  return (
    <div className="lesson-review">
      <p lang="ja">{QUESTIONS[1].word}</p>
      <div>
        <p aria-live="polite">
          {last ? (
            <>
              It comes back in <b>{inWords(history.at(-1)!)}</b>. How well do you know it then?
            </>
          ) : (
            "How well did you remember this one?"
          )}
        </p>
        <div role="group" aria-label="Grade the word">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              disabled={grades.length >= MAX_GRADES}
              onClick={() => useGrades.set([...grades, g])}
            >
              {NAMES[g]} <small>{waits[g]}</small>
            </button>
          ))}
        </div>
        {last && (
          <p className="lesson-history">
            {history.join(" → ")}{" "}
            <button type="button" className="as-link" onClick={useGrades.reset}>
              Forget it all
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

/** A lesson of two pages with its check and its review, the way TanoshiGo builds a long one. */
export function Lesson() {
  const { page, picks, marked } = useLesson();
  const grades = useGrades();
  const passed = marked && QUESTIONS.every((q, i) => picks[i] === q.right);
  return (
    <figure className="instrument lesson">
      <div className="lesson-tabs" role="group" aria-label="Pages of the lesson">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            type="button"
            aria-label={i < CHECK ? `Page ${tab}` : tab}
            aria-current={page === i ? "page" : undefined}
            disabled={i === REVIEW && !passed}
            onClick={() => set({ page: i })}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="lesson-sheet stacked">
        {PAGES.map((letters, i) => (
          <div key={letters[0].kana} data-on={page === i || undefined}>
            <div className="lesson-letters">
              {letters.map((l) => (
                <p key={l.kana}>
                  <span lang="ja">{l.kana}</span>
                  <b>{l.reads}</b>
                </p>
              ))}
            </div>
            <button type="button" className="button" onClick={() => set({ page: i + 1 })}>
              {i + 1 < CHECK ? "Next page" : "Take the check"}
            </button>
          </div>
        ))}
        <div data-on={page === CHECK || undefined}>
          <Check picks={picks} marked={marked} passed={passed} />
        </div>
        <div data-on={page === REVIEW || undefined}>
          <Review grades={grades} />
        </div>
      </div>
      <figcaption>
        A lesson of two pages, made for this site. As in the app, a missed question points back to
        the page that taught it, and the app’s own scheduler sets the review times.
      </figcaption>
    </figure>
  );
}
