"use client";

import { useEffect, useRef } from "react";
import { Choice } from "@/components/Choice";
import { AS_FOUND, ITEMS, type Mark, percent, testingFrom } from "@/lib/instruments/evidence";
import { stage, TIER_NAMES } from "@/lib/instruments/staging";
import { remember } from "@/lib/store/instrumentStore";
import { useLevels } from "@/lib/store/levels";
import { Stairs } from "./Stairs";
import { useFirstSight } from "./useFirstSight";

const useMarks = remember<Mark[]>("evidence", AS_FOUND);
const MARKS: { key: Mark; text: string }[] = [
  { key: "met", text: "Met" },
  { key: "partly", text: "Partly" },
  { key: "not", text: "Not met" },
];
/** The item that is tried out once, to show what the marks do. */
const TRIED = 1;

/** Three marks on a checklist, and how far they carry the whole agency. */
export function Evidence() {
  const marks = useMarks();
  const stairs = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => timers.current.forEach(clearTimeout);
  const put = (i: number, mark: Mark) =>
    useMarks.set(useMarks.get().map((m, k) => (k === i ? mark : m)));

  useFirstSight(stairs, () => {
    if (marks !== useMarks.first) return;
    timers.current = [
      setTimeout(() => put(TRIED, "met"), 700),
      setTimeout(() => useMarks.reset(), 3000),
    ];
  });
  useEffect(() => stop, []);

  const share = Math.round(percent(marks));
  const testing = testingFrom(marks);
  const { tier } = stage({ ...useLevels.first, VV: testing });
  return (
    <figure className="instrument proof">
      <div ref={stairs}>
        <Stairs tier={tier} />
      </div>
      <div className="proof-box">
        <div className="proof-says" aria-live="polite">
          <b>{share}%</b>
          <span className="sr-only">
            Level {tier}, {TIER_NAMES[tier]}.{" "}
          </span>
          <div className="stacked">
            <p data-on={testing === 1 || undefined}>
              Half isn’t enough. Testing stays at level 1, but all core areas need at least level 2
              before the overall rating can reach 3.
            </p>
            <p data-on={testing === 2 || undefined}>
              Now Testing reaches level 2. That was the last requirement holding the overall rating
              at level 2.
            </p>
          </div>
        </div>
        {ITEMS.map((item, i) => (
          <div key={item} className="proof-item">
            <p id={`proof-${i}`}>{item}</p>
            <Choice
              labelledby={`proof-${i}`}
              name={`proof-${i}`}
              options={MARKS}
              on={marks[i]}
              onPick={(mark) => {
                stop();
                put(i, mark);
              }}
            />
          </div>
        ))}
      </div>
    </figure>
  );
}
