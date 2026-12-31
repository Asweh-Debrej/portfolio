"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Truck } from "@/components/toys/kit";
import { judge, SHORTEST, type Verdict } from "@/lib/instruments/visit";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useVisits = remember<Record<Verdict, number>>("visits", { trip: 0, short: 0, left: 0 });

/** A minute at the landfill, in milliseconds here, and the last one the clock shows. */
const MINUTE = 280;
const LAST = 30;
/** From the button until the truck has passed the gate. */
const TO_THE_GATE = 450;

const stay = (n: number) =>
  n < 1 ? "Less than a minute" : n === 1 ? "One minute" : `${n} minutes`;
const ROWS: [Verdict, string][] = [
  ["trip", "Trips"],
  ["short", "Too short"],
  ["left", "Left the queue"],
];

/** One truck at the gate. The visitor decides how long it stays, and sees what it counts as. */
export function Visit({ children }: { children: ReactNode }) {
  const visits = useVisits();
  const [truck, setTruck] = useState(0);
  const [at, setAt] = useState<"gate" | "inside" | "gone">("gate");
  const [minutes, setMinutes] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>("trip");
  const scene = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (at !== "inside") return;
    let clock = 0;
    const start = setTimeout(() => {
      clock = window.setInterval(() => setMinutes((m) => Math.min(LAST, m + 1)), MINUTE);
    }, TO_THE_GATE);
    return () => {
      clearTimeout(start);
      clearInterval(clock);
    };
  }, [at]);

  const enter = () => {
    setMinutes(0);
    setAt("inside");
  };
  const leave = (after?: number) => {
    const v = judge(after);
    setVerdict(v);
    setAt("gone");
    useVisits.set({ [v]: visits[v] + 1 });
  };
  const next = () => {
    setTruck((n) => n + 1);
    setMinutes(0);
    setAt("gate");
  };
  useFirstSight(scene, () => at === "gate" && enter());

  const move = {
    gate: { label: "Drive in", go: enter },
    inside: { label: "Drive out", go: () => leave(minutes) },
    gone: { label: "Next truck", go: next },
  }[at];
  const now = at === "gone" ? verdict : at;
  const words: Record<typeof now, string> = {
    gate: "A truck is waiting in front of the landfill.",
    inside: `The clock runs from the gate on. The shortest stay that counts is a setting. Here it is ${SHORTEST} minutes.`,
    trip: `${stay(minutes)} inside, and out again. That is a trip.`,
    short: `${stay(minutes)} is too short for a trip. The visit is kept, with that reason.`,
    left: "It left the queue before the gate. This visit is kept as well, with that reason.",
  };
  return (
    <figure className="visit">
      <div ref={scene} className="visit-scene" data-at={at} data-back={now === "left" || undefined}>
        {children}
        <p className="visit-clock">
          {minutes}
          <small>min</small>
        </p>
        <i />
        <i />
        <svg key={truck} viewBox="-.74 -.34 1.48 .68" aria-hidden="true">
          <Truck color="var(--pane)" />
        </svg>
      </div>
      <div className="visit-desk">
        <div>
          <div className="stacked" aria-live="polite">
            {(Object.keys(words) as (typeof now)[]).map((w) => (
              <p key={w} data-on={w === now || undefined}>
                {words[w]}
              </p>
            ))}
          </div>
          <div className="visit-buttons">
            <button ref={main} type="button" className="button" onClick={move.go}>
              {move.label}
            </button>
            {at === "gate" && (
              <button
                type="button"
                className="button"
                onClick={() => {
                  leave();
                  main.current!.focus();
                }}
              >
                Turn back
              </button>
            )}
          </div>
        </div>
        <dl>
          {ROWS.map(([v, label]) => (
            <div key={v}>
              <dt>{label}</dt>
              <dd>{visits[v]}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption>The rule in small, with made-up trucks.</figcaption>
    </figure>
  );
}
