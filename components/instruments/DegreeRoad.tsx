"use client";

import { useEffect, useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import { tween } from "@/components/toys/kit";
import {
  bend,
  CASES,
  CEILING,
  costOn,
  FIRST_AIM,
  roadOf,
  type Spot,
  TOP,
} from "@/lib/instruments/paragon";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useAim = remember("aim", FIRST_AIM);

const ROADS = CASES.map((_, i) => roadOf(i));
const LABELS = ["None", "1M", "5M", "10M"];
const SCALE = [1, 20, 40, 60, 80, 100];

const dollars = (v: number) => `$${v.toLocaleString("en")}`;
const across = (degree: number) => ((degree - 1) / (TOP - 1)) * 100;
const up = (cost: number) => (cost / CEILING) * 100;
/** It comes in level from the left edge of the window. The step up after degree 1 would only look like a dent. */
const draw = ([, ...road]: Spot[]) =>
  `M-20 ${(100 - up(road[0].cost)).toFixed(2)}L${road.map((p) => `${across(p.degree).toFixed(2)} ${(100 - up(p.cost)).toFixed(2)}`).join("L")}`;

/**
 * The price of every degree as a road that climbs. It ends where money alone is
 * not enough any more, and with more pops it runs flatter and further.
 */
export function DegreeRoad() {
  const { pops, degree } = useAim();
  /** What is drawn while the road bends or the knob is on its way. */
  const [now, setNow] = useState<{ road: Spot[]; degree: number } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});
  const shown = now ?? { road: ROADS[pops], degree };

  const glide = (from: typeof shown, to: typeof shown, ms: number) => {
    stop.current();
    stop.current = tween(
      ms,
      (k) =>
        setNow({
          road: bend(from.road, to.road, k),
          degree: from.degree + (to.degree - from.degree) * k,
        }),
      () => setNow(null),
    );
  };
  useEffect(() => () => stop.current(), []);
  useFirstSight(field, () => glide({ ...shown, degree: 1 }, shown, 1100));

  const choose = (to: number) => {
    const next = { pops: to, degree: Math.min(degree, CASES[to].costs.length) };
    useAim.set(next);
    glide(shown, { road: ROADS[to], degree: next.degree }, 700);
  };
  const aim = (to: number) => {
    stop.current();
    setNow(null);
    useAim.set({ degree: to });
  };

  const { costs, towers, bare, more } = CASES[pops];
  const last = costs.length;
  const cost = costs[degree - 1];
  const extra = towers[degree - 1];
  return (
    <figure className="instrument climb">
      <div className="climb-top">
        <div>
          <h2>
            Degree {degree} for {dollars(cost)}
          </h2>
          <p>
            {extra > 0
              ? `The cheapest route uses ${extra} new ${extra === 1 ? "tower" : "towers"}. If you place no new ones, it costs ${dollars(bare[degree - 1])}.`
              : cost > costs[0]
                ? "The cheapest route takes no new towers."
                : "That is the price of the Paragon itself."}
          </p>
        </div>
        <Choice
          label="Pops so far"
          shown
          name="paragon-pops"
          options={LABELS.map((label, key) => ({
            key,
            text: (
              <>
                {label}
                <span className="sr-only">
                  , degree {Math.min(degree, CASES[key].costs.length)} for{" "}
                  {dollars(CASES[key].costs[Math.min(degree, CASES[key].costs.length) - 1])}
                </span>
              </>
            ),
          }))}
          on={pops}
          onPick={choose}
        />
      </div>
      <div className="climb-plot">
        <div ref={field} className="climb-field">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={draw(shown.road)} />
            <path d={draw(shown.road)} />
          </svg>
          <input
            type="range"
            min={1}
            max={last}
            value={degree}
            style={{ width: `calc(${across(last)}% + 60px)` }}
            onChange={(e) => aim(+e.target.value)}
            aria-label="Degree"
            aria-valuetext={`${degree}, ${dollars(cost)}`}
          />
          <b
            style={{
              left: `${across(shown.degree)}%`,
              bottom: `${up(costOn(shown.road, shown.degree))}%`,
            }}
            aria-hidden="true"
          >
            {Math.round(shown.degree)}
          </b>
        </div>
        <div className="climb-scale" aria-hidden="true">
          {SCALE.map((d) => (
            <span key={d} style={{ left: `${across(d)}%` }}>
              {d}
            </span>
          ))}
        </div>
        <p>
          Cash alone gets you to degree {last}. For the next degree, you need{" "}
          {more.toLocaleString("en")} more pops.
        </p>
      </div>
      <figcaption>
        The planner calculated these prices for the Apex Plasma Master on Medium in solo play. The
        three required towers are already bought.
      </figcaption>
    </figure>
  );
}
