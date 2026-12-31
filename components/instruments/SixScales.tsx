"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { Choice } from "@/components/Choice";
import { list, RATINGS } from "@/lib/instruments/ratings";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

/** Whether the levels come from the checklist. Nothing yet means nobody pressed anything. */
const useWay = remember<"chosen" | "counted">("way", "chosen");
const WAYS = [
  { key: "chosen", text: "By judgement" },
  { key: "counted", text: "By checklist" },
] as const;
const LEVELS = [0, 1, 2, 3, 4, 5];

/** How many balls stand on the fullest level, whichever way they came there. */
const tallest = (levels: number[]) =>
  Math.max(1, ...LEVELS.map((v) => levels.filter((l) => l === v).length));

/** Every level that was given in the study, on six scales. One switch sends all of them over. */
export function SixScales() {
  const way = useWay();
  const rows = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => clearTimeout(timer.current);

  useFirstSight(rows, () => {
    if (way === "chosen") timer.current = setTimeout(() => useWay.set("counted"), 1500);
  });
  useEffect(() => stop, []);

  return (
    <figure className="instrument scales" data-way={way}>
      <Choice
        label="How they rated the agency"
        name="way"
        options={WAYS}
        on={way}
        onPick={(key) => {
          stop();
          useWay.set(key);
        }}
      />
      <div className="stacked scales-says" aria-live="polite">
        <p data-on={way === "chosen" || undefined}>Same evidence, different ratings from 1 to 5.</p>
        <p data-on={way === "counted" || undefined}>
          With the checklist, the ratings here are at most one level apart.
        </p>
      </div>
      <div ref={rows} className="scales-rows" role="list">
        {RATINGS.map((r) => {
          const levels = r[way];
          return (
            <div
              key={r.no}
              role="listitem"
              style={
                {
                  "--high": Math.max(tallest(r.chosen), tallest(r.counted)),
                } as CSSProperties
              }
            >
              <b>{r.name}</b>
              <span className="sr-only">
                {levels.length ? `Levels ${list(levels)}` : "Nobody finished"}
              </span>
              <div className="scales-stage" aria-hidden="true">
                {r.chosen.map((from, i) => {
                  const v = levels[i];
                  return (
                    <span
                      key={i}
                      data-gone={v === undefined || undefined}
                      style={
                        {
                          "--v": v ?? from,
                          "--k": levels.slice(0, i).filter((o) => o === (v ?? from)).length,
                          "--i": i,
                        } as CSSProperties
                      }
                    >
                      <i />
                    </span>
                  );
                })}
                {!levels.length && <em>Nobody finished</em>}
              </div>
              <div className="scales-road" aria-hidden="true">
                {LEVELS.map((v) => (
                  <span key={v}>{v}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <figcaption>
        Each ball represents one person’s rating. Seven participants assessed the same fictional
        agency across some of the six topics shown, out of SPBE’s 47 indicators. The checklist can
        give a level of 0 when a practice is absent.
      </figcaption>
    </figure>
  );
}
