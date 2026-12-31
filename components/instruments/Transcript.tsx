"use client";

import { type CSSProperties, useRef, useState } from "react";
import {
  BLOCK,
  COURSES,
  matches,
  nextGrade,
  places,
  READ,
  SIGNED_GRADES,
  written,
} from "@/lib/instruments/transcript";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useGrades = remember("grades", SIGNED_GRADES);

const NUMBERS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

/** A signed transcript whose grades can be changed afterwards, and the check that should see it. */
export function Transcript() {
  const grades = useGrades();
  const block = useRef<HTMLDivElement>(null);
  const keys = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(false);
  useFirstSight(block, () => setRead(true));

  const text = written(grades);
  const at = places(text);
  const match = matches(grades);
  const changed = COURSES.map((_, i) => i).filter((i) => grades[i] !== SIGNED_GRADES[i]);
  const lit = new Set(changed.flatMap((i) => Array.from(grades[i], (_, k) => at[i] + k)));

  const [one] = changed;
  const news =
    changed.length === 1
      ? `${COURSES[one].code} changed from ${SIGNED_GRADES[one]} to ${grades[one]}.`
      : `${NUMBERS[changed.length]} grades have changed.`;
  const says = !changed.length ? 0 : !match ? 1 : changed.some((i) => at[i] < READ) ? 3 : 2;
  const sayings = [
    ["Every grade is as it was signed.", "Press one to change it."],
    [news, "The check detects the change."],
    [news, "The check misses the change."],
    [news, "The hash treats D as A."],
  ];

  return (
    <div className="transcript">
      <p>
        The same student with ten courses, one square for each character. The project’s own hash
        reads only the white ones.
      </p>
      <div ref={block} className="transcript-text" data-read={read || undefined} aria-hidden="true">
        {Array.from({ length: BLOCK }, (_, i) => (
          <i
            key={i}
            data-lit={lit.has(i) || undefined}
            data-rest={i >= text.length || undefined}
            style={i < READ ? ({ "--i": i } as CSSProperties) : undefined}
          />
        ))}
      </div>
      <div ref={keys} className="transcript-grades" role="group" aria-label="Grades">
        {COURSES.map(({ code, name }, i) => (
          <button
            key={code}
            type="button"
            data-read={at[i] < READ || undefined}
            data-changed={changed.includes(i) || undefined}
            aria-label={`${code} ${grades[i]}, ${name}`}
            onClick={() => useGrades.set(grades.map((g, k) => (k === i ? nextGrade(g) : g)))}
          >
            <small>{code}</small>
            {` ${grades[i]}`}
          </button>
        ))}
      </div>
      <div className="transcript-check">
        <div aria-live="polite">
          <strong>{match ? "Match" : "No match"}</strong>
          <div className="stacked">
            {sayings.map(([first, second], i) => (
              <p key={i} data-on={i === says || undefined}>
                <span>{first}</span> <span>{second}</span>
              </p>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="as-link"
          hidden={!changed.length}
          onClick={() => {
            useGrades.reset();
            keys.current!.querySelector("button")!.focus();
          }}
        >
          Start over
        </button>
      </div>
    </div>
  );
}
