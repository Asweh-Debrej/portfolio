"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Screen } from "@/components/evidence/Screen";
import type { ShotName } from "@/components/evidence/ShotImage";
import { Truck, tween } from "@/components/toys/kit";
import { markings, type Road, road } from "@/lib/toys/road";

interface Moment {
  clock: string;
  text: string;
  map: string;
  phone: string;
}

/** Four minutes of one simulated day, photographed on two screens at the same time. */
const DAY: Moment[] = [
  {
    clock: "05:57",
    text: "The gate opens in three minutes. Three trucks have been standing in front of it since last night. This driver has only just left.",
    map: "Map at 05:57. Three trucks stand at the closed gate, and nobody is inside.",
    phone: "The driver’s phone at 05:57: driving at 27 km/h, no trips yet.",
  },
  {
    clock: "08:30",
    text: "The morning peak. Seventeen trucks queue on the road and three more wait inside for the scale. A truck that joins now waits about two hours. This driver has been in line since 07:57.",
    map: "Map at 08:30. A line of trucks bends away from the gate, and more wait behind it for the scale.",
    phone: "The driver’s phone at 08:30: in the queue, at the gate, waiting for 34 minutes.",
  },
  {
    clock: "10:44",
    text: "The wait is down to 22 minutes. This driver’s first trip has been counted, and the second load should reach the gate around 12:01.",
    map: "Map at 10:44. A handful of trucks is left at the gate.",
    phone:
      "The driver’s phone at 10:44: heading for the landfill, arrival around 12:01, one trip today.",
  },
  {
    clock: "13:46",
    text: "No queue any more, and 571.9 tonnes have been weighed. This driver has parked after two trips and 162 kilometres.",
    map: "Map at 13:46. One truck is near the scale and one is tipping its load.",
    phone: "The driver’s phone at 13:46: parked, two trips and 161.7 kilometres today.",
  },
];
const PEAK = 1;
const shot = (kind: "map" | "driver", clock: string) =>
  `ritase-${kind}-${clock.replace(":", "")}` as ShotName;

/** Where a truck stands along the road, and the middle of the sign with the time beside it. */
interface Stop {
  s: number;
  sign: Corner;
}
interface Way {
  road: Road;
  width: number;
  stops: Stop[];
}
type Corner = readonly [x: number, y: number];

/** Beyond the edge of the window, so that no end of the road shows. */
const BEYOND = 1.2;
/**
 * The bend of the toy on the desk, in strokes of road: to the right, round, and back on
 * the ground that the two screens stand on. Trucks and signs are given by where they are
 * from the left, two on each straight. The bend ends in line with the screens below it.
 */
function way(width: number, radius: number, places: readonly Corner[]): Way {
  const turn = width - radius - 1.1;
  const there = road({ x: -BEYOND, y: 0.5, angle: 0 }, [
    turn + BEYOND,
    [radius, 180],
    turn + BEYOND,
  ]);
  return {
    road: there,
    width,
    stops: places.map(([truck, sign], i) =>
      i < 2
        ? { s: truck + BEYOND, sign: [sign, 0.5] }
        : { s: there.length - truck - BEYOND, sign: [sign, 0.5 + 2 * radius] },
    ),
  };
}
const WIDE = way(18.5, 1.12, [
  [2.3, 4],
  [9.5, 11.2],
  [12.9, 11.2],
  [5.7, 4],
]);
const NARROW = way(8.86, 1, [
  [1.15, 2.75],
  [4.7, 6.3],
  [6.6, 5],
  [3.05, 1.45],
]);
/** From the middle of a sign to where the markings begin again. */
const CLEAR = 0.95;

function Lanes({ way, at }: { way: Way; at: number }) {
  const { road, width, stops } = way;
  const [last, next] = [stops[Math.floor(at)].s, stops[Math.ceil(at)].s];
  const { x, y, angle } = road.at(last + (next - last) * (at % 1));
  // A truck always stops right before the sign, whichever way it drives.
  const signs = stops.map(({ s, sign }): [number, number] => {
    const middle = s + Math.abs(sign[0] - road.at(s).x);
    return [middle - CLEAR, middle + CLEAR];
  });
  return (
    <svg viewBox={`0 0 ${width} ${road.at(road.length).y + 0.5}`} aria-hidden="true">
      <path d={road.d} stroke="#16130c" strokeWidth="1" />
      <path d={markings(road, signs)} className="marks" />
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        {/* No marking shows between the load and the cab. */}
        <rect x=".2" y="-.06" width=".15" height=".12" fill="#16130c" />
        <Truck color="var(--red)" />
      </g>
    </svg>
  );
}

/** A day at the landfill. A truck drives from minute to minute, and two screens keep up. */
export function RitaseDay() {
  const [at, setAt] = useState(PEAK);
  /** Where the truck is, counted in stops, while it is on its way. */
  const [now, setNow] = useState(PEAK);
  // The other minutes are fetched when somebody comes near the road.
  const [near, setNear] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  const go = (to: number) => {
    setAt(to);
    stop.current();
    stop.current = tween(420 + 330 * Math.abs(to - now), (k) => setNow(now + (to - now) * k));
  };
  return (
    <figure
      className="instrument day"
      onPointerEnter={() => setNear(true)}
      onFocusCapture={() => setNear(true)}
    >
      <div className="day-road" role="radiogroup" aria-label="Time of day">
        {[WIDE, NARROW].map((w) => (
          <Lanes key={w.width} way={w} at={now} />
        ))}
        {DAY.map((m, i) => (
          <label
            key={m.clock}
            className="day-sign"
            style={
              {
                "--wx": WIDE.stops[i].sign[0],
                "--wy": WIDE.stops[i].sign[1],
                "--nx": NARROW.stops[i].sign[0],
                "--ny": NARROW.stops[i].sign[1],
              } as CSSProperties
            }
          >
            <input type="radio" name="ritase-day" checked={at === i} onChange={() => go(i)} />
            <span>{m.clock}</span>
          </label>
        ))}
      </div>
      <div className="day-ground">
        <div className="stacked day-text" aria-live="polite">
          {DAY.map((m, i) => (
            <p key={m.clock} data-on={at === i || undefined}>
              {m.text}
            </p>
          ))}
        </div>
        <div className="day-screens">
          {(["map", "driver"] as const).map((kind) => (
            <div key={kind} className="stacked">
              {DAY.map(
                (m, i) =>
                  (near || at === i) && (
                    <div key={m.clock} data-on={at === i || undefined}>
                      <Screen
                        name={shot(kind, m.clock)}
                        alt={kind === "map" ? m.map : m.phone}
                        sizes="(min-aspect-ratio: 1/1) 40vw, 96vw"
                      />
                    </div>
                  ),
              )}
            </div>
          ))}
        </div>
        <figcaption>
          The supervisors’ map and one driver’s phone in the same minute. The interface is
          Indonesian; the client, the places and the trucks are made up. Map data © OpenStreetMap
          contributors, boundaries BPS and OCHA ROAP.
        </figcaption>
      </div>
    </figure>
  );
}
