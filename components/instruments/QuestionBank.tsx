"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Choice } from "@/components/Choice";
import { LEFT, squaresOf } from "@/lib/instruments/course";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

/** How many checks the questions have been through. */
const useChecks = remember<number>("bank", LEFT.length - 1);
const SQUARES = squaresOf(LEFT[0]);
const EACH = 900;

const STAGES: { label: string; says: ReactNode }[] = [
  { label: "All", says: "All the original beginner questions." },
  {
    label: "Without templates",
    says: (
      <>
        I removed questions made from templates. Some sounded wrong in Japanese, like{" "}
        <span lang="ja">まだ朝ごはんを返さない</span>, roughly “still not returning breakfast”.
      </>
    ),
  },
  {
    label: "Taught kanji",
    says: "Questions using kanji the course doesn’t teach were also removed, unless the reading above the kanji was enough.",
  },
];

/** The questions for beginners, a hundred to a square, and what two checks left of them. */
export function QuestionBank() {
  const checks = useChecks();
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => timers.current.forEach(clearTimeout);

  useFirstSight(box, () => {
    if (checks !== useChecks.first) return;
    useChecks.set(0);
    timers.current = STAGES.slice(1).map((_, i) =>
      setTimeout(() => useChecks.set(i + 1), (i + 1) * EACH),
    );
  });
  useEffect(() => stop, []);

  const kept = squaresOf(LEFT[checks]);
  return (
    <div ref={box} className="bank">
      <div className="bank-squares" aria-hidden="true">
        {Array.from({ length: SQUARES }, (_, i) => (
          <i key={i} data-out={i >= kept || undefined} />
        ))}
      </div>
      <Choice
        label="Question bank checks"
        name="bank"
        options={STAGES.map(({ label }, i) => ({ key: i, text: label }))}
        on={checks}
        onPick={(i) => {
          stop();
          useChecks.set(i);
        }}
      />
      <div className="bank-says" aria-live="polite">
        <p>
          <b>{LEFT[checks].toLocaleString("en")}</b> questions
        </p>
        <div className="stacked">
          {STAGES.map(({ label, says }, i) => (
            <p key={label} data-on={checks === i || undefined}>
              {says}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
