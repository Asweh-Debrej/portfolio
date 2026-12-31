"use client";

import { useEffect, useRef } from "react";
import { isStill, tween } from "@/components/toys/kit";
import { FULL, inSteps, net, NEXT_DAY, SETTLES_AFTER, swing } from "@/lib/instruments/weighing";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

type Answer = "none" | "second" | "new";
const useAnswer = remember<Answer>("old-visit", "none");

const inKilos = (kg: number) => kg.toLocaleString("en");
const FALSE_LOAD = net({ first: FULL.kg, second: NEXT_DAY })!;
/** What the big number says, and what is said beside it. */
const SHOWN: Record<Answer, { kg: number; words: string }> = {
  none: {
    kg: NEXT_DAY,
    words: `The same truck, the next morning. Yesterday it was weighed at ${inKilos(FULL.kg)} kg and drove off without a second weighing. What is this number?`,
  },
  second: {
    kg: FALSE_LOAD,
    words: `Then its load was ${inKilos(FALSE_LOAD)} kg. But the truck was full both times, so this load never existed.`,
  },
  new: {
    kg: NEXT_DAY,
    words:
      "Then yesterday’s visit is closed with a reason, and today’s begins with a first weighing.",
  },
};
const ANSWERS = Object.keys(SHOWN) as Answer[];

/** The question about an open visit, put to the visitor. */
export function OldVisit() {
  const answer = useAnswer();
  const box = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const stop = useRef(() => {});
  const show = (kg: number) => (number.current!.textContent = inKilos(inSteps(kg)));

  const say = (next: Answer) => {
    stop.current();
    const [from, to] = [SHOWN[answer].kg, SHOWN[next].kg];
    useAnswer.set(next);
    if (from !== to) stop.current = tween(600, (k) => show(from + (to - from) * k));
  };
  useFirstSight(box, () => {
    if (answer !== "none" || isStill()) return;
    const ms = SETTLES_AFTER * 1000;
    stop.current = tween(ms, (_, raw) => show(NEXT_DAY * (1 + swing(raw * SETTLES_AFTER) * 0.045)));
  });
  useEffect(() => () => stop.current(), []);

  return (
    <div ref={box} className="old-visit" data-false={answer === "second" || undefined}>
      <p className="weigh-number">
        <span ref={number} key={answer}>
          {inKilos(SHOWN[answer].kg)}
        </span>
        <small>kg</small>
      </p>
      <div className="stacked" aria-live="polite">
        {ANSWERS.map((a) => (
          <p key={a} data-on={a === answer || undefined}>
            {SHOWN[a].words}
          </p>
        ))}
      </div>
      <fieldset className="answers">
        <legend className="sr-only">What the number is</legend>
        {(
          [
            ["second", "The second weighing"],
            ["new", "A new load"],
          ] as const
        ).map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="old-visit"
              checked={answer === value}
              onChange={() => say(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
