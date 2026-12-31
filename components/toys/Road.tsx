"use client";

import { useRef } from "react";
import * as R from "@/lib/toys/road";
import { Drawing, inOut, n, type ToyProps, Truck, tween } from "./kit";

/** Where four trucks stand on one lap. */
const TRUCKS = [0.09, 0.21, 0.47, 0.7];
/** Laps of traffic: the one before the toy, the toy itself, and two that have gone on. */
const LAPS = 4;

interface LaneProps {
  /** What is drawn, and what takes the press. */
  piece: R.Road;
  /** Where the trucks go, which is further than the toy. */
  way: R.Road;
  /** Length of one lap, in strokes. */
  lap: number;
  w: number;
  /** Height of the toy on that way. */
  top?: number;
  className: string;
  /** The road is already drawn underneath, as one piece with what follows. */
  bare?: boolean;
  onDone: () => void;
}

/** Trucks on one road. A press moves each of them one stage on, a quarter of a lap. */
function Lane({ piece, way, lap, w, top = 0, className, bare, onDone }: LaneProps) {
  const trucks = useRef<SVGGElement>(null);
  const gone = useRef(0);
  const busy = useRef(false);

  const loop = LAPS * lap;
  const place = (s: number) => {
    const { x, y, angle } = way.at(((s % loop) + loop) % loop);
    return `translate(${n(x)} ${n(y - top)}) rotate(${n(angle)})`;
  };
  const start = (i: number) => R.LEAD + (Math.floor(i / 4) - 1 + TRUCKS[i % 4]) * lap;

  const drive = () => {
    if (busy.current) return;
    busy.current = true;
    const from = gone.current;
    tween(
      2200,
      (_, k) => {
        [...trucks.current!.children].forEach((g, i) => {
          const own = inOut(Math.min(1, Math.max(0, (k - (i % 4) * 0.03) / 0.91)));
          g.setAttribute("transform", place(start(i) + from + own * 0.25 * lap));
        });
      },
      () => {
        gone.current = (from + 0.25 * lap) % loop;
        busy.current = false;
        onDone();
      },
    );
  };

  return (
    <button
      type="button"
      className={`toy ${className}`}
      data-play
      onClick={drive}
      aria-label="Send the trucks on"
    >
      <Drawing w={w} h={7.6}>
        <path d={piece.d} className="road" style={{ stroke: bare ? undefined : "var(--ink)" }} />
        {!bare && <path d={piece.d} className="dashes" />}
        <g ref={trucks} data-loose>
          {Array.from({ length: LAPS * TRUCKS.length }, (_, i) => (
            <g key={i} transform={place(start(i))}>
              <Truck color="var(--red)" />
            </g>
          ))}
        </g>
      </Drawing>
    </button>
  );
}

export function Road({ say }: ToyProps) {
  const trips = useRef(11);
  const done = () => say(`${++trips.current} trips counted`);
  return (
    <>
      <Lane
        piece={R.DESK_PIECE}
        way={R.DESK_WAY}
        lap={26.46}
        w={11}
        className="on-desk"
        onDone={done}
      />
      <Lane
        piece={R.PHONE_PIECE}
        way={R.PHONE_WAY}
        lap={33.16}
        w={14.45}
        top={R.PHONE_TOP}
        className="on-phone"
        bare
        onDone={done}
      />
    </>
  );
}
