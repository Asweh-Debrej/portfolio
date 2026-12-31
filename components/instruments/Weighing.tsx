"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isStill } from "@/components/toys/kit";
import {
  DECK,
  EMPTY,
  FULL,
  net,
  reading,
  SCENES,
  SETTLES_AFTER,
  type Stage,
  swing,
  type Truck,
} from "@/lib/instruments/weighing";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useStage = remember<Stage>("visit", "full");

/** What is said at every stage, and the one thing to do next. */
const TEXT: Record<Stage, { words: string; move: string; to: Stage }> = {
  full: {
    words: "A full truck has come in. Its weight can be saved once the number stands still.",
    move: "Let it come back empty",
    to: "empty",
  },
  empty: {
    words: "The same truck on its way out, empty this time.",
    move: "Finish and print the ticket",
    to: "printed",
  },
  printed: {
    words: "The difference is what the truck brought. The driver takes the ticket along.",
    move: "Weigh another truck",
    to: "full",
  },
};
const STAGES = Object.keys(TEXT) as Stage[];

const inKilos = (kg: number) => kg.toLocaleString("en");
const linear = (k: number) => k;
const brake = (k: number) => 1 - (1 - k) ** 2.2;
const pullAway = (k: number) => k * k;

/** Part of a movement. Gets the seconds since it began and says when it is over. */
type Part = (seconds: number) => boolean;

/**
 * One truck, weighed twice.
 *
 * The number follows the truck: it rises as the axles roll onto the deck, and
 * swings until the truck has come to rest on its springs. Nothing can be saved
 * before that, as in the real program.
 */
export function Weighing() {
  const stage = useStage();
  const [steady, setSteady] = useState(true);
  const road = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const here = useRef({ x: 0, truck: FULL });
  const raf = useRef(0);

  const put = (x: number, truck: Truck, off = 0) => {
    here.current = { x, truck };
    const el = body.current!;
    el.style.setProperty("--x", x.toFixed(4));
    el.style.setProperty("--heading", String(truck.heading));
    el.toggleAttribute("data-empty", !truck.full);
    number.current!.textContent = inKilos(reading(x, truck, off));
  };
  const drive =
    (truck: Truck, from: number, to: number, seconds: number, ease: (k: number) => number): Part =>
    (s) => {
      const k = Math.min(1, s / seconds);
      put(from + (to - from) * ease(k), truck);
      return k === 1;
    };
  const settle =
    (truck: Truck): Part =>
    (s) => {
      put(truck.heading * swing(s) * 0.05, truck, swing(s) * 0.045);
      return s >= SETTLES_AFTER;
    };
  /** Far enough from the deck to be out of sight. */
  const outside = () => road.current!.clientWidth / road.current!.clientHeight / 2 + 1.3;

  const play = (parts: Part[]) => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    const done = () => {
      raf.current = 0;
      setSteady(true);
    };
    if (!parts.length) return done();
    let began = 0;
    let i = 0;
    const tick = (now: number) => {
      began ||= now;
      if (parts[i]((now - began) / 1000)) {
        i++;
        began = 0;
      }
      if (i === parts.length) done();
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  /** How everything stands once a stage has come to rest. */
  const rest = (at: Stage) => {
    const { truck } = SCENES[at];
    if (truck) put(0, truck);
    else put(EMPTY.heading * outside(), EMPTY);
    play([]);
  };

  const go = (to: Stage) => {
    useStage.set(to);
    if (isStill()) return rest(to);
    const next = SCENES[to].truck;
    const { x, truck } = here.current;
    const far = outside();
    const parts: Part[] = [];
    if (Math.abs(x) < far) {
      const away = 1.3 * (1 - Math.abs(x) / far) + 0.1;
      parts.push(drive(truck, x, truck.heading * far, away, x === 0 ? pullAway : linear));
    }
    if (next) {
      parts.push(drive(next, -next.heading * far, 0, 1.5, brake), settle(next));
      setSteady(false);
    }
    play(parts);
  };

  const push = () => {
    const { truck } = SCENES[stage];
    if (!truck || raf.current || isStill()) return;
    setSteady(false);
    play([settle(truck)]);
  };

  // What was left here last time comes in after hydration, and it comes in at rest.
  useLayoutEffect(() => {
    if (!raf.current) rest(stage);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the stage itself changes
  }, [stage]);

  // The first time it is seen, the truck has only just stopped.
  useFirstSight(road, push);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const scene = SCENES[stage];
  const rows: [label: string, kg?: number][] = [
    ["First weighing", steady || stage !== "full" ? scene.first : undefined],
    ["Second weighing", scene.second],
    ["Net load", net(scene)],
  ];
  return (
    <figure className="instrument weigh">
      <div ref={road} className="weigh-road" style={{ "--deck": DECK } as CSSProperties}>
        <i />
        <button
          ref={body}
          type="button"
          onClick={push}
          tabIndex={scene.truck ? 0 : -1}
          aria-label="Push the truck"
        >
          <svg viewBox="-1.12 -.33 2.24 .66" aria-hidden="true">
            <rect x="-1.1" y="-.31" width="1.52" height=".62" rx=".1" fill="#fff" />
            <rect x="-1" y="-.21" width="1.32" height=".42" rx=".05" fill="#00a565" />
            <path
              d="M.59-.265H.8A.2.22 0 0 1 1-.045V.045A.2.22 0 0 1 .8.265H.59A.09.09 0 0 1 .5.175V-.175A.09.09 0 0 1 .59-.265Z"
              fill="#ffd01f"
            />
            <rect x=".7" y="-.2" width=".12" height=".4" rx=".05" fill="#16130c" />
          </svg>
        </button>
      </div>
      <div className="weigh-desk">
        <p className="weigh-number">
          <span ref={number}>{inKilos(FULL.kg)}</span>
          <small>kg</small>
        </p>
        <div className="weigh-ticket" data-printed={stage === "printed" || undefined}>
          <dl>
            {rows.map(([term, kg]) => (
              <div key={term} data-open={kg === undefined || undefined}>
                <dt>{term}</dt>
                <dd>{kg === undefined ? "not yet" : `${inKilos(kg)} kg`}</dd>
              </div>
            ))}
          </dl>
          <p>Simulation. Not a valid ticket.</p>
        </div>
        <div className="weigh-act">
          <div className="stacked" aria-live="polite">
            {STAGES.map((s) => (
              <p key={s} data-on={s === stage || undefined}>
                {TEXT[s].words}
              </p>
            ))}
          </div>
          <button
            type="button"
            className="button"
            aria-disabled={!steady}
            onClick={() => steady && go(TEXT[stage].to)}
          >
            {steady ? TEXT[stage].move : "Wait for a steady weight"}
          </button>
        </div>
      </div>
      <figcaption>
        The weights are made up. The program itself reads the number from the scale.
      </figcaption>
    </figure>
  );
}
