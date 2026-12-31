"use client";

import { useRef, useState } from "react";
import { Drawing, inOut, n, type ToyProps, tween } from "./kit";

/** Competition plates in their real colours, in the order a bar is loaded: the heavy ones first. */
const PLATES = [
  { kg: 25, color: "var(--red)", h: 4.5, w: 0.86 },
  { kg: 20, color: "var(--blue)", h: 4.5, w: 0.78 },
  { kg: 10, color: "var(--green)", h: 3.3, w: 0.62 },
  { kg: 5, color: "var(--paper)", h: 2.3, w: 0.52 },
];
const BAR = 20;
/** Plates per side at first, so that it never lies there empty. */
const START = 2;
const W = 13.2;
const H = 4.6;
const C = { x: W / 2, y: H - 2.25 };
/** Where the plates begin, from the middle. */
const COLLAR = 2.75;
const GAP = 0.09;
/** Left edge of each plate, from the middle. */
const AT = PLATES.map((_, i) =>
  PLATES.slice(0, i).reduce((x, p) => x + p.w + GAP, COLLAR + 0.26 + GAP),
);

const total = (count: number) => BAR + 2 * PLATES.slice(0, count).reduce((s, p) => s + p.kg, 0);
/** The middle of the bar comes up before its ends do. */
const bar = (middle: number, ends: number) =>
  `M${C.x - COLLAR} ${n(C.y - ends)}Q${C.x} ${n(C.y - 2 * middle + ends)} ${C.x + COLLAR} ${n(C.y - ends)}`;

/** Two presses load the bar, the third one lifts it, and the next one strips it again. */
export function Barbell({ say }: ToyProps) {
  const [count, setCount] = useState(START);
  const lifted = useRef(false);
  const busy = useRef(false);
  const steel = useRef<SVGPathElement>(null);
  const sides = useRef<(SVGGElement | null)[]>([]);

  const pose = (middle: number, ends: number) => {
    steel.current!.setAttribute("d", bar(middle, ends));
    sides.current.forEach((s) => s!.setAttribute("transform", `translate(0 ${n(-ends)})`));
  };
  const lift = () => {
    const height = 1.5;
    const slack = 0.34;
    const at = (h: number) => pose(h, Math.max(0, h - slack));
    busy.current = true;
    tween(
      1150,
      (_, k) => at(height * inOut(Math.min(1, k / 0.62))),
      () =>
        tween(
          300,
          (k) => at(height * (1 - k)),
          () =>
            tween(
              420,
              (_, k) => pose(-0.16 * Math.sin(k * Math.PI * 2) * (1 - k), 0),
              () => {
                busy.current = false;
                say(`${total(count)} kg, lifted`);
              },
            ),
          (k) => k * k,
        ),
    );
  };
  const press = () => {
    if (busy.current) return;
    if (count < PLATES.length) {
      setCount(count + 1);
      say(`${total(count + 1)} kg on the bar`);
    } else if (!lifted.current) {
      lifted.current = true;
      lift();
    } else {
      lifted.current = false;
      setCount(START);
      say(`Back to ${total(START)} kg`);
    }
  };

  return (
    <button
      type="button"
      className="toy barbell"
      data-play="2"
      onClick={press}
      aria-label="Load the bar, then lift it"
    >
      <Drawing w={W} h={H}>
        <path
          ref={steel}
          d={bar(0, 0)}
          fill="none"
          stroke="var(--ink)"
          strokeWidth=".3"
          strokeLinecap="round"
        />
        {[-1, 1].map((side, i) => (
          <g
            key={side}
            ref={(el) => {
              sides.current[i] = el;
            }}
          >
            <g transform={`translate(${C.x} ${C.y}) scale(${side} 1)`} fill="var(--ink)">
              <rect x={COLLAR} y="-.24" width={W / 2 - COLLAR} height=".48" rx=".14" />
              <rect x={COLLAR} y="-.52" width=".26" height="1.04" rx=".1" />
              {PLATES.map((p, k) => (
                <rect
                  key={p.kg}
                  x={AT[k]}
                  y={-p.h / 2}
                  width={p.w}
                  height={p.h}
                  rx=".24"
                  fill={p.color}
                  className="disc"
                  data-off={k >= count || undefined}
                />
              ))}
            </g>
          </g>
        ))}
      </Drawing>
    </button>
  );
}
