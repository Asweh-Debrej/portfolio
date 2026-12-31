"use client";

import { useRef, useState } from "react";
import { Drawing, linear, type ToyProps, tween } from "./kit";

const POLES = [
  { x: 2.1, h: 3, name: "Low pole", room: 4 },
  { x: 4.9, h: 4.9, name: "Middle pole", room: 7 },
  { x: 7.7, h: 6.8, name: "High pole", room: 10 },
];
const W = 9.1;
const GROUND = 7.6;
const THICK = 0.58;
const FROM = { x: -2.4, y: 5.4 };

interface Ring {
  id: number;
  pole: number;
}
const FIRST: Ring[] = [0, 0, 1, 1, 1, 2].map((pole, id) => ({ id, pole }));

const heightOf = (rings: Ring[], ring: Ring) =>
  GROUND - 0.29 - rings.filter((r) => r.pole === ring.pole && r.id < ring.id).length * THICK;

/** The contest in small: poles of three heights, one throw per press. */
export function Rings({ say }: ToyProps) {
  const [rings, setRings] = useState(FIRST);
  const next = useRef(FIRST.length);
  const layer = useRef<SVGGElement>(null);

  const press = () => {
    const id = next.current++;
    const pole = (id + 2) % POLES.length;
    const { x, h, name, room } = POLES[pole];
    const ring = { id, pole };
    const kept =
      rings.filter((r) => r.pole === pole).length >= room
        ? rings.filter((r) => r.pole !== pole)
        : rings;
    const all = [...kept, ring];
    const top = GROUND - h - 0.6;
    const rest = heightOf(all, ring);
    setRings(all);
    const put = (px: number, py: number, tilt = 0) =>
      layer
        .current!.querySelector(`[data-id="${id}"]`)
        ?.setAttribute("transform", `translate(${px} ${py}) rotate(${tilt})`);
    tween(
      560,
      (k) =>
        put(
          FROM.x + (x - FROM.x) * k,
          FROM.y + (top - FROM.y) * k - 6 * k * (1 - k),
          -26 * (1 - k),
        ),
      () =>
        tween(
          340,
          (k) => put(x, top + (rest - top) * k),
          () => say(name),
          (k) => k * k,
        ),
      linear,
    );
  };

  return (
    <button type="button" className="toy rings" data-play onClick={press} aria-label="Throw a ring">
      <Drawing w={W} h={GROUND}>
        {POLES.map((p) => (
          <path
            key={p.x}
            d={`M${p.x} ${GROUND + 0.15}V${GROUND - p.h}`}
            stroke="var(--ink)"
            strokeWidth=".5"
            strokeLinecap="round"
          />
        ))}
        <g ref={layer} stroke="var(--red)" strokeWidth=".5" strokeLinecap="round">
          {rings.map((r) => (
            <path
              key={r.id}
              data-id={r.id}
              d="M-.78 0H.78"
              // A thrown ring starts out of sight; the throw moves it from there.
              transform={
                r.id < FIRST.length
                  ? `translate(${POLES[r.pole].x} ${heightOf(rings, r)})`
                  : `translate(${FROM.x} 90)`
              }
            />
          ))}
        </g>
      </Drawing>
    </button>
  );
}
