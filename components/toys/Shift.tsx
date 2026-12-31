"use client";

import { useRef } from "react";
import { ringAt } from "@/lib/toys/road";
import { Digger, Drawing, n, type ToyProps, tween } from "./kit";

type State = "off" | "idle" | "working";
/** One made-up day of one machine, in hours. */
const DAY: { from: number; to: number; state: State }[] = [
  { from: 0, to: 6.2, state: "off" },
  { from: 6.2, to: 6.7, state: "idle" },
  { from: 6.7, to: 9.6, state: "working" },
  { from: 9.6, to: 10.2, state: "idle" },
  { from: 10.2, to: 11.9, state: "working" },
  { from: 11.9, to: 13, state: "off" },
  { from: 13, to: 16.4, state: "working" },
  { from: 16.4, to: 16.9, state: "idle" },
  { from: 16.9, to: 24, state: "off" },
];
const COLORS: Record<State, string> = {
  off: "var(--ink)",
  idle: "var(--paper)",
  working: "var(--orange)",
};
const WORDS: Record<State, string> = { off: "Off", idle: "Idling", working: "Working" };
const C = 4.5;
const R = 4;
const START = 2;

const at = (hour: number, r = R) => {
  const a = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  return `${n(C + r * Math.cos(a))} ${n(C + r * Math.sin(a))}`;
};
const middle = (i: number) => (DAY[i].from + DAY[i].to) / 2;
const stateAt = (hour: number) => DAY.find((d) => hour >= d.from && hour < d.to)!.state;
const clock = (hour: number) => {
  const tens = Math.round((hour * 60) / 10) * 10;
  return `${String(Math.floor(tens / 60) % 24).padStart(2, "0")}:${String(tens % 60).padStart(2, "0")}`;
};
const turn = (hour: number) => `rotate(${n((hour / 24) * 360)} ${C} ${C}) translate(${C} ${C - R})`;

/** The road closes into a ring of twenty-four hours, and one machine drives through its day. */
export function Shift({ say }: ToyProps) {
  const machine = useRef<SVGGElement>(null);
  const time = useRef<SVGTextElement>(null);
  const word = useRef<SVGTextElement>(null);
  const stop = useRef(START);
  const hour = useRef(middle(START));
  const cancel = useRef(() => {});

  const press = () => {
    cancel.current();
    stop.current = (stop.current + 1) % DAY.length;
    const from = hour.current;
    const to = middle(stop.current) + (middle(stop.current) < from ? 24 : 0);
    cancel.current = tween(
      420 + (to - from) * 130,
      (k) => {
        hour.current = (from + (to - from) * k) % 24;
        machine.current!.setAttribute("transform", turn(hour.current));
        time.current!.textContent = clock(hour.current);
        word.current!.textContent = WORDS[stateAt(hour.current)];
      },
      () => say(`${clock(hour.current)}, ${WORDS[DAY[stop.current].state].toLowerCase()}`),
    );
  };

  return (
    <button
      type="button"
      className="toy shift"
      data-play
      onClick={press}
      aria-label="Drive on to the next change of the day"
    >
      <Drawing w={9} h={9}>
        <path d={ringAt([0, 0])} className="road" />
        {DAY.filter((d) => d.state !== "off").map((d) => (
          <path
            key={d.from}
            d={`M${at(d.from)}A${R} ${R} 0 0 1 ${at(d.to)}`}
            fill="none"
            stroke={COLORS[d.state]}
            strokeWidth=".62"
          />
        ))}
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = at(h, 3.05).split(" ");
          return (
            <text
              key={h}
              x={x}
              y={y}
              dy=".34em"
              fontSize=".52"
              fontWeight="600"
              textAnchor="middle"
            >
              {h}
            </text>
          );
        })}
        <text
          ref={time}
          x={C}
          y={C}
          dy=".2em"
          fontSize="1.56"
          fontWeight="800"
          letterSpacing="-.03em"
          textAnchor="middle"
        >
          {clock(middle(START))}
        </text>
        <text ref={word} x={C} y={C + 1.12} fontSize=".6" fontWeight="600" textAnchor="middle">
          {WORDS[DAY[START].state]}
        </text>
        <g ref={machine} transform={turn(middle(START))}>
          <g transform="scale(1.62)">
            <Digger color="var(--paper)" tracks="var(--ink)" />
          </g>
        </g>
      </Drawing>
    </button>
  );
}
