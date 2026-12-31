/**
 * A truck on a weighbridge, seen from above.
 *
 * The number is worked out from where the truck stands: an axle counts once its
 * wheels are on the deck. Positions are in widths of the road, measured from the
 * middle of the deck. The weights are those of the simulated day in the
 * screenshots.
 */

export interface Truck {
  kg: number;
  full: boolean;
  /** 1 drives to the right, into the site. -1 drives back out. */
  heading: 1 | -1;
}

export const DECK = 3.5;
/** How far the axles stand from the middle of the truck, and what each carries. */
const AXLES = [
  { at: 0.72, share: 0.3 },
  { at: -0.62, share: 0.7 },
];
/** The number on a screen of this kind moves in steps of ten. */
export const inSteps = (kg: number) => Math.round(kg / 10) * 10;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** What the deck feels with `truck` at `x`. `off` is how far a swing pushes the reading, as a share. */
export function reading(x: number, truck: Truck, off = 0): number {
  const share = AXLES.reduce(
    (sum, a) => sum + a.share * clamp((DECK / 2 - Math.abs(x + truck.heading * a.at)) / 0.16 + 0.5),
    0,
  );
  return inSteps(truck.kg * share * (1 + off));
}

/** After this many seconds a swing is smaller than one step of the number. */
export const SETTLES_AFTER = 1.8;
/** A truck on its springs, `s` seconds after the brakes: from nothing, to a swing, to nothing. */
export const swing = (s: number) =>
  s >= SETTLES_AFTER ? 0 : Math.sin(s * 11) * Math.exp(-s * 2.7);

export const FULL: Truck = { kg: 13450, full: true, heading: 1 };
export const EMPTY: Truck = { kg: 6200, full: false, heading: -1 };
/** What the same truck weighs the next morning, with a load that is a little lighter. */
export const NEXT_DAY = 13000;

/** Where a visit can be: weighed full, back on the scale empty, or done. */
export type Stage = "full" | "empty" | "printed";

interface Scene {
  /** What stands on the deck, if anything does. */
  truck?: Truck;
  /** What the program has written down so far. */
  first: number;
  second?: number;
}

export const SCENES: Record<Stage, Scene> = {
  full: { truck: FULL, first: FULL.kg },
  empty: { truck: EMPTY, first: FULL.kg },
  printed: { first: FULL.kg, second: EMPTY.kg },
};

/** The load is the difference, whichever weighing was the heavier. */
export const net = ({ first, second }: Pick<Scene, "first" | "second">) =>
  second === undefined ? undefined : Math.abs(first - second);

/** One line of what a scale sends, byte by byte, and what every byte stands for. */
export const LINE: [byte: string, means: string][] = [
  ["02", "start"],
  ["20", "space"],
  ["20", "space"],
  ["31", "1"],
  ["32", "2"],
  ["33", "3"],
  ["34", "4"],
  ["30", "0"],
  ["4B", "K"],
  ["47", "G"],
  ["4D", "M"],
  ["0D", "end of"],
  ["0A", "line"],
];
