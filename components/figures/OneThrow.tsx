"use client";

import { type CSSProperties, useRef, useState } from "react";
import { useFirstSight } from "@/components/instruments/useFirstSight";

/** Seconds that are drawn, and the moment the driver lets go of the button. */
const LENGTH = 5;
const RELEASED = 2.7;
/** From the program: the magazine waits this long after a throw, and shakes this long. */
const WAIT = 0.6;
const SHAKE = 0.8;

type Stretch = [from: number, to: number, fires?: boolean];
const THREADS: { name: string; does: string; busy: Stretch[] }[] = [
  {
    name: "Wheels",
    does: "follow the driver to a spot",
    busy: [
      [0, 1.7],
      [4.4, LENGTH],
    ],
  },
  {
    name: "Controller",
    does: "one button picks the pole, another one fires",
    busy: [
      [0.7, 0.95],
      [2.1, RELEASED, true],
    ],
  },
  { name: "Rollers", does: "keep the two speeds for that pole", busy: [[0.95, LENGTH]] },
  {
    name: "Magazine",
    does: `waits ${WAIT} seconds, then shakes the rings flat for ${SHAKE}`,
    busy: [[RELEASED + WAIT, RELEASED + WAIT + SHAKE]],
  },
];

/** Four threads as four lanes, and what each of them does while one ring is thrown. */
export function OneThrow() {
  const figure = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  useFirstSight(figure, () => setPlay(true));

  return (
    <figure ref={figure} className="one-throw" data-play={play || undefined}>
      <ul>
        {THREADS.map(({ name, does, busy }) => (
          <li key={name}>
            <b>{name}</b> {does}
            <div aria-hidden="true">
              <span>
                {busy.map(([from, to, fires]) => (
                  <i
                    key={from}
                    data-fires={fires}
                    style={
                      {
                        "--from": from / LENGTH,
                        "--part": (to - from) / LENGTH,
                      } as CSSProperties
                    }
                  />
                ))}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <figcaption>
        One throw, from left to right. The two times of the magazine are from the program. The rest
        depends on the driver and is only drawn.
      </figcaption>
    </figure>
  );
}
