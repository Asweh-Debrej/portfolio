"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { isStill } from "@/components/toys/kit";
import { toDegrees } from "@/lib/instruments/arm";
import { plan, SAMPLE_MS } from "@/lib/instruments/move";
import { useMove } from "@/lib/store/move";
import { useFirstSight } from "./useFirstSight";

const whole = (radians: number) => Math.round(toDegrees(radians)).toString().replace("-", "\u2212");

/** The one message that carries a move, and the board going through it pair by pair. */
export function MoveMessage() {
  const move = useMove();
  const { poses } = useMemo(() => plan(move), [move]);
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => clearInterval(timer.current);

  const play = () => {
    stop();
    if (isStill()) return setAt(poses.length - 1);
    const start = performance.now();
    setAt(0);
    timer.current = setInterval(() => {
      const i = Math.floor((performance.now() - start) / SAMPLE_MS);
      setAt(Math.min(i, poses.length - 1));
      if (i >= poses.length) stop();
    }, SAMPLE_MS / 2);
  };
  useFirstSight(box, play);
  useEffect(() => stop, []);

  const now = poses[at ?? 0];
  return (
    <figure className="message">
      <p>
        <span className="sr-only">
          One message with {poses.length} pairs of angles, one pair for every 50 milliseconds.
        </span>
        <span aria-hidden="true">
          {'{ "mode": '}
          {move.mode === "line" ? 1 : 2}
          {', "paths": [ '}
          {poses.map((p, i) => (
            <span key={i}>
              <i data-on={i === at || undefined}>
                [{whole(p.a1)}, {whole(p.a2)}]
              </i>
              {i < poses.length - 1 ? ", " : " "}
            </span>
          ))}
          {"] }"}
        </span>
      </p>
      <div>
        <dl>
          <div>
            <dt>Joint 1, DC motor</dt>
            <dd>{whole(now.a1)}°</dd>
          </div>
          <div>
            <dt>Joint 2, stepper motor</dt>
            <dd>{whole(now.a2)}°</dd>
          </div>
        </dl>
        <button ref={box} type="button" className="button" onClick={play}>
          Play it back
        </button>
      </div>
      <figcaption>
        The last move of the arm at the top, rounded to whole degrees. In the message there is also
        a number to tell it from the one before.
      </figcaption>
    </figure>
  );
}
