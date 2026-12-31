"use client";

import { useState } from "react";
import { weekAt } from "@/lib/toys/road";
import { Drawing, n, type ToyProps } from "./kit";

const lane = (day: number) => 0.5 + day * 2;
/** Day, start, length, colour. A made-up week with one clash on Tuesday. */
const CLASSES = [
  [0, 2.1, 2.2, "var(--paper)"],
  [0, 5.2, 2.3, "var(--mint)"],
  [1, 2.7, 2.5, "var(--paper)"],
  [2, 2.1, 2, "var(--mint)"],
  [2, 6, 2.2, "var(--paper)"],
  [3, 6.4, 2.2, "var(--paper)"],
  [4, 2.4, 2.2, "var(--mint)"],
] as const;
const block = (day: number, from: number, length: number) =>
  `M${lane(day)} ${n(from + 0.34)}V${n(from + length - 0.34)}`;

/** The road folds into five lanes, one for each day. Two classes clash until one of them moves. */
export function Week({ say }: ToyProps) {
  const [moved, setMoved] = useState(false);
  const press = () => {
    setMoved(!moved);
    say(moved ? "Two classes clash on Tuesday" : "Moved to Thursday, no clash");
  };
  return (
    <button
      type="button"
      className="toy week"
      data-play
      onClick={press}
      aria-label={moved ? "Bring the clash back" : "Fix the clash"}
    >
      <Drawing w={9} h={10.7}>
        <path d={weekAt([0, 0])} className="road" />
        {["M", "T", "W", "T", "F"].map((d, i) => (
          <text
            key={i}
            x={lane(i)}
            y="1.72"
            fontSize=".56"
            fontWeight="700"
            textAnchor="middle"
            style={{ fill: "var(--field)" }}
          >
            {d}
          </text>
        ))}
        <g strokeWidth=".68" strokeLinecap="round">
          {CLASSES.map(([day, from, length, color]) => (
            <path key={`${day}${from}`} d={block(day, from, length)} stroke={color} />
          ))}
          <path
            d={block(1, 4.4, 2.3)}
            className="slide"
            style={{
              stroke: moved ? "var(--mint)" : "var(--red)",
              transform: moved ? "translate(4px, -1.6px)" : "none",
            }}
          />
        </g>
      </Drawing>
    </button>
  );
}
