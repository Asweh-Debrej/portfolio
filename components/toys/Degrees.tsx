"use client";

import { useRef } from "react";
import TABLE from "@/lib/toys/paragon-degrees.json";
import { archAt } from "@/lib/toys/road";
import { Drawing, n, type ToyProps, tween } from "./kit";

/**
 * Computed with the planner's own solver for one case: Apex Plasma Master on
 * Medium, solo, the three tier-5 towers owned and no pops yet. An entry is the
 * cheapest cost, or the pops needed when money alone is not enough.
 */
const costOf = (degree: number) => {
  const entry = TABLE[degree - 1];
  return Array.isArray(entry)
    ? `$${entry[0].toLocaleString("en")}`
    : `${entry.toLocaleString("en")} pops`;
};
const STOPS = [40, 60, 66, 80, 100, 20];
const R = 3.55;
const C = { x: 4.75, y: 4.05 };
const W = 9.5;
const HALF = Math.PI * R;

const angle = (degree: number) => Math.PI * (1 - (degree - 1) / 99);
const ball = (degree: number) => {
  const a = angle(degree);
  return { cx: n(C.x + R * Math.cos(a)), cy: n(C.y - R * Math.sin(a)) };
};
const filled = (degree: number) => `${n(((degree - 1) / 99) * HALF)} 99`;

/** The road arches into a gauge from degree 1 to 100, with what each degree costs. */
export function Degrees({ say }: ToyProps) {
  const knob = useRef<SVGCircleElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const number = useRef<SVGTextElement>(null);
  const cost = useRef<SVGTextElement>(null);
  const stop = useRef(0);
  const now = useRef(STOPS[0]);
  const cancel = useRef(() => {});

  const press = () => {
    cancel.current();
    stop.current = (stop.current + 1) % STOPS.length;
    const from = now.current;
    const to = STOPS[stop.current];
    cancel.current = tween(
      760,
      (k) => {
        now.current = Math.round(from + (to - from) * k);
        const at = ball(from + (to - from) * k);
        knob.current!.setAttribute("cx", String(at.cx));
        knob.current!.setAttribute("cy", String(at.cy));
        fill.current!.setAttribute("stroke-dasharray", filled(from + (to - from) * k));
        number.current!.textContent = String(now.current);
        cost.current!.textContent = costOf(now.current);
      },
      () => say(to > 65 ? "Money alone is not enough" : `Degree ${to} for ${costOf(to)}`),
    );
  };
  const first = STOPS[0];

  return (
    <button
      type="button"
      className="toy degrees"
      data-play
      onClick={press}
      aria-label="Aim for another degree"
    >
      <Drawing w={W} h={7.35}>
        <path d={archAt([0, 0])} className="road" />
        <path
          ref={fill}
          d={`M${C.x - R} ${C.y}a${R} ${R} 0 0 1 ${2 * R} 0`}
          fill="none"
          stroke="var(--sky)"
          strokeWidth=".56"
          strokeLinecap="round"
          strokeDasharray={filled(first)}
        />
        <circle ref={knob} {...ball(first)} r=".82" fill="var(--paper)" />
        <text
          ref={number}
          x={C.x}
          y={C.y + 0.5}
          fontSize="2.5"
          fontWeight="800"
          letterSpacing="-.03em"
          textAnchor="middle"
        >
          {first}
        </text>
        <text ref={cost} x={C.x} y={C.y + 1.55} fontSize=".72" fontWeight="640" textAnchor="middle">
          {costOf(first)}
        </text>
        <text x={C.x} y={C.y + 2.25} fontSize=".5" fontWeight="540" textAnchor="middle">
          in the game
        </text>
      </Drawing>
    </button>
  );
}
