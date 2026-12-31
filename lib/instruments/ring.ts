/**
 * Throwing rings onto poles, seen from the side and measured in metres.
 *
 * Distances and heights are worked out from the contest's field drawings: the
 * nearest pole of each kind, counted from the edge of the area the robot may
 * use. Roller speeds are the robot's own presets for the red side. The flight is
 * drawn: nobody recorded the angle or the speed at which a ring left the robot.
 */

export interface Pole {
  name: string;
  points: number;
  /** Metres from the edge of the robot's area, and metres above the floor. */
  x: number;
  height: number;
  /** Revolutions per minute of the upper and the lower roller. */
  upper: number;
  lower: number;
  /** How far the drawn flight rises over a straight line, and how long it takes. */
  arc: number;
  ms: number;
}

export const POLES: Pole[] = [
  { name: "nearest", points: 10, x: 0.8, height: 1, upper: 1730, lower: 1800, arc: 0.34, ms: 430 },
  { name: "middle", points: 30, x: 2.7, height: 1.2, upper: 2360, lower: 2700, arc: 0.5, ms: 640 },
  { name: "farthest", points: 70, x: 4, height: 1.9, upper: 2370, lower: 3970, arc: 0.42, ms: 760 },
];

/** Where a ring waits, and where it leaves the rollers. */
export const STACK = { x: -1.12, y: 0.78 };
export const MOUTH = { x: -0.5, y: 0.78 };
export const THICKNESS = 0.115;

/** Height of the ring that lies on `below` others. */
export const lies = (below: number) => THICKNESS * (below + 0.5);
/** So many rings leave the top of the pole free. */
export const room = (pole: Pole) => Math.floor((pole.height - 0.2) / THICKNESS);

/** The drawn flight: `k` runs from 0 at the rollers to 1 above the pole. */
export function flight(pole: Pole, k: number) {
  const end = pole.height + 0.12;
  return {
    x: MOUTH.x + (pole.x - MOUTH.x) * k,
    y: MOUTH.y + (end - MOUTH.y) * k + 4 * pole.arc * k * (1 - k),
  };
}

/** The last pole thrown at, and the rings on every pole. */
export interface Throws {
  pole: number;
  rings: number[];
}
export const NO_THROWS: Throws = { pole: 1, rings: [0, 0, 0] };

export function throwAt({ rings }: Throws, pole: number): Throws {
  const full = rings[pole] >= room(POLES[pole]);
  return { pole, rings: rings.map((n, i) => (i === pole ? (full ? 1 : n + 1) : n)) };
}
