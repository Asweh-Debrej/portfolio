"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { isStill, linear, tween } from "@/components/toys/kit";
import {
  flight,
  lies,
  MOUTH,
  NO_THROWS,
  POLES,
  room,
  STACK,
  throwAt,
} from "@/lib/instruments/ring";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useThrows = remember("throws", NO_THROWS);

/** A place in metres: right of the edge of the robot's area, and above the floor. */
const at = (x: number, y = 0) => ({ "--x": x, "--y": y }) as CSSProperties;
const IN_STACK = 5;
const ROLLER = 0.33;

const inRpm = (speed: number) => `${speed.toLocaleString("en")} rpm`;

/**
 * Three poles at their real distance and height. A press on one sets the speed
 * of both rollers and throws a ring at it.
 */
export function RingThrow() {
  const { pole, rings } = useThrows();
  /** Turns each roller has made so far, and the number of throws. */
  const [turned, setTurned] = useState([0, 0]);
  const [throws, setThrows] = useState(0);
  /** The pole a ring is on its way to. */
  const [flying, setFlying] = useState<number | null>(null);
  const ring = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});

  const launch = (to: number) => {
    stop.current();
    const target = POLES[to];
    const next = throwAt(useThrows.get(), to);
    useThrows.set(next);
    setTurned(([a, b]) => [a - target.upper / 900, b + target.lower / 900]);
    setThrows((n) => n + 1);
    if (isStill()) return;

    const put = (x: number, y: number) => {
      ring.current?.style.setProperty("--x", x.toFixed(3));
      ring.current?.style.setProperty("--y", y.toFixed(3));
    };
    const top = flight(target, 1).y;
    const rest = lies(next.rings[to] - 1);
    const fall = (k: number) => k * k;
    // The rollers come up to speed, the ring goes in, through the air and down the pole.
    const steps: Parameters<typeof tween>[] = [
      [240, () => put(STACK.x, STACK.y)],
      [260, (k) => put(STACK.x + (MOUTH.x - STACK.x) * k, STACK.y), undefined, fall],
      [target.ms, (k) => put(flight(target, k).x, flight(target, k).y), undefined, linear],
      [90 + 170 * target.height, (k) => put(target.x, top + (rest - top) * k), undefined, fall],
    ];
    const run = (i: number) => {
      if (i === steps.length) return setFlying(null);
      const [ms, step, , ease] = steps[i];
      stop.current = tween(ms, step, () => run(i + 1), ease);
    };
    put(STACK.x, STACK.y);
    setFlying(to);
    run(0);
  };

  // One ring by itself, if nobody has thrown any yet.
  useFirstSight(scene, () => {
    if (rings.every((n) => n === 0)) launch(pole);
  });
  useEffect(() => () => stop.current(), []);

  const { points, height, upper, lower } = POLES[pole];
  return (
    <figure className="instrument throw">
      <div className="throw-says">
        <h2>Pick a pole</h2>
        <p aria-live="polite">
          {points} points, {height.toFixed(1)} m high. Upper roller: {inRpm(upper)}. Lower roller:{" "}
          {inRpm(lower)}.
        </p>
      </div>
      <div ref={scene} className="throw-scene">
        <div className="throw-robot" aria-hidden="true">
          <div className="throw-stack" data-turn={throws ? throws % 2 : undefined}>
            {Array.from({ length: IN_STACK }, (_, i) => (
              <i key={i} style={at(STACK.x, STACK.y + i * 0.135)} />
            ))}
          </div>
          {turned.map((turns, i) => (
            <span
              key={i}
              className="throw-roller"
              style={{
                ...at(MOUTH.x, MOUTH.y + (i ? -ROLLER : ROLLER)),
                rotate: `${turns.toFixed(2)}turn`,
              }}
            />
          ))}
        </div>
        {POLES.map((p, i) => (
          <button
            key={p.name}
            type="button"
            className="throw-pole"
            style={at(p.x, p.height)}
            aria-label={`Throw at the ${p.name} pole: ${p.points} points, ${p.x} metres away`}
            onClick={() => launch(i)}
          />
        ))}
        {POLES.flatMap((p, i) =>
          // The last ring on a pole is still in the air until its throw has ended.
          Array.from({ length: Math.min(room(p), rings[i] - (flying === i ? 1 : 0)) }, (_, k) => (
            <i key={`${i}${k}`} style={at(p.x, lies(k))} />
          )),
        )}
        <i ref={ring} className="throw-flying" hidden={flying === null} />
      </div>
      <div className="throw-floor" aria-hidden="true">
        <span>Robot</span>
        {POLES.map((p, i) => (
          <b key={p.name} style={at(p.x)} data-on={pole === i || undefined}>
            {p.points}
            <span>{p.x.toFixed(1)} m</span>
          </b>
        ))}
      </div>
      <figcaption>
        The scores, pole heights and distances are from the competition, and the roller speeds are
        from our program. The robot and its flight path are simplified, and here every ring lands.
      </figcaption>
    </figure>
  );
}
