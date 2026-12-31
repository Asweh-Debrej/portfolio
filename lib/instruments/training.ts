/**
 * One training and the job it prepares for, as they stand on the screens of IHCD,
 * and the line between them. The first model took a training for a competency, so
 * the line could only reach one. In the rebuilt model it reaches all it serves.
 */
import { type Road, road } from "@/lib/toys/road";

export type Model = "first" | "rebuilt";

export const TRAINING = "Risk-based audits";
/** A job asks for each competency at a level, and this is the highest. */
export const TOP_LEVEL = 5;

interface Competency {
  name: string;
  level: number;
  /** Whether the training is linked to it. */
  served?: boolean;
}
export const COMPETENCIES: Competency[] = [
  { name: "Audit planning", level: 3, served: true },
  { name: "Audit technique", level: 4, served: true },
  { name: "Risk management", level: 2, served: true },
  { name: "Integrity", level: 3 },
  { name: "Communication", level: 3 },
  { name: "National unity", level: 2 },
];
/** The only one in the first model: the one straight ahead. */
const AHEAD = 1;

export const reached = (model: Model) =>
  COMPETENCIES.flatMap((c, i) => ((model === "first" ? i === AHEAD : c.served) ? [i] : []));

/* The lines, measured in heights of a row from the top left corner of the list. */

/** How thick a line is. */
export const THICK = 0.76;
/** Further than any window is wide, for a line that comes in from its edge. */
const FAR = 40;
/** Further than any list is wide. The style sheet knows where a line has to stop. */
const ON = 20;
/** Between the row of the training and the list below it, in a narrow window. */
export const HEADING = 0.8;

export interface Line {
  /** Place of the competency it leads to. */
  to: number;
  d: string;
  /** Its length when it stops at the left edge of the list. Every step to the right adds as much. */
  lead: number;
}
const line = (to: number, { d, length, at }: Road): Line => ({
  to,
  d,
  lead: length - at(length).x,
});

const level = (i: number) => i + 0.5;
const served = COMPETENCIES.flatMap((c, i) => (c.served ? [i] : []));

const TURN = 45;
/** With this radius two bends lead exactly one row up or down. */
const SWEEP = 0.5 / (1 - Math.cos((TURN * Math.PI) / 180));
const WAY = 2 * SWEEP * Math.sin((TURN * Math.PI) / 180);

/** In a wide window the training comes in from the left and forks. */
export const WIDE: Line[] = served.map((i) => {
  if (i === AHEAD) return line(i, road({ x: -FAR, y: level(i), angle: 0 }, [FAR + ON]));
  const turn = i < AHEAD ? -TURN : TURN;
  const from = { x: -WAY, y: level(AHEAD), angle: 0 };
  return line(i, road(from, [[SWEEP, turn], [SWEEP, -turn], ON]));
});

/** Half a row, so that the space between two lines ends as round as the lines do. */
const BEND = 0.5;
const SPINE = THICK / 2;
/** Off the line that runs down the list, from above a row or from below it. */
const off = (to: number, row: number, side: 1 | -1) =>
  line(
    to,
    road({ x: SPINE, y: level(row) - side * BEND, angle: side * 90 }, [[BEND, -side * 90], ON]),
  );

/**
 * In a narrow one it comes in from the right, above the list, and runs down its
 * left side. Where it goes on past a row, the corner below that row is round too.
 */
export const NARROW: Line[] = served.flatMap((i) => {
  if (i > AHEAD) {
    const from = { x: SPINE, y: level(AHEAD) - BEND, angle: 90 };
    return [line(i, road(from, [i - AHEAD, [BEND, -90], ON])), off(i, i - 1, -1)];
  }
  if (i < AHEAD) return [off(i, i, 1), off(i, i, -1)];
  const y = -HEADING - 0.5;
  const down = level(i) - y - 2 * BEND;
  const from = { x: FAR, y, angle: 180 };
  return [line(i, road(from, [FAR - SPINE - BEND, [BEND, -90], down, [BEND, -90], ON]))];
});
