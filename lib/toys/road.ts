/**
 * A road the way a driver would describe it: so far straight on, then a bend.
 * Measured in strokes, and worked out by hand because the server cannot ask an
 * SVG path for a point.
 */

/** Straight on for a distance, or a bend with a radius and degrees, clockwise when positive. */
export type Stretch = number | readonly [radius: number, degrees: number];

interface Spot {
  x: number;
  y: number;
  /** Which way the road goes there, in degrees. 0 is to the right, 90 is down. */
  angle: number;
}

export interface Road {
  from: Spot;
  stretches: readonly Stretch[];
  d: string;
  length: number;
  at: (s: number) => Spot;
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const n = (v: number) => Math.round(v * 1000) / 1000;

const farOf = (s: Stretch) => (typeof s === "number" ? s : Math.abs(rad(s[1])) * s[0]);

const ahead = ({ x, y, angle }: Spot, far: number): Spot => ({
  x: x + far * Math.cos(rad(angle)),
  y: y + far * Math.sin(rad(angle)),
  angle,
});

/** `radius` is negative for a bend to the left. */
function around({ x, y, angle }: Spot, radius: number, far: number): Spot {
  const next = angle + (far / radius) * (180 / Math.PI);
  return {
    x: x + radius * (Math.sin(rad(next)) - Math.sin(rad(angle))),
    y: y - radius * (Math.cos(rad(next)) - Math.cos(rad(angle))),
    angle: next,
  };
}

export function road(from: Spot, stretches: readonly Stretch[]): Road {
  let here = from;
  let length = 0;
  let d = `M${n(from.x)} ${n(from.y)}`;
  const parts = stretches.map((s) => {
    const start = here;
    const since = length;
    const bend = typeof s !== "number";
    const radius = bend ? s[0] * Math.sign(s[1]) : 0;
    const far = farOf(s);
    const at = (k: number) => (bend ? around(start, radius, k) : ahead(start, k));
    here = at(far);
    length += far;
    d += bend
      ? `A${s[0]} ${s[0]} 0 0 ${radius > 0 ? 1 : 0} ${n(here.x)} ${n(here.y)}`
      : `L${n(here.x)} ${n(here.y)}`;
    return { since, at };
  });
  return {
    from,
    stretches,
    d,
    length,
    at(distance) {
      const s = Math.min(length, Math.max(0, distance));
      let part = parts[0];
      for (const p of parts) if (p.since <= s) part = p;
      return part.at(s - part.since);
    },
  };
}

/** The piece of a road between two distances along it. */
export function cut(whole: Road, start: number, end: number): Road {
  let since = 0;
  const kept = whole.stretches.flatMap((s): Stretch[] => {
    const far = farOf(s);
    const part = Math.min(end, since + far) - Math.max(start, since);
    since += far;
    if (part <= 1e-6) return [];
    return [typeof s === "number" ? part : [s[0], (s[1] * part) / far]];
  });
  return road(whole.at(start), kept);
}

/** One marking and the gap around it. */
const MARK = 0.58;

/**
 * The markings of a road, which stop for whatever covers it. Every line of them has
 * a whole number, so a marking is never cut in half.
 */
export function markings(whole: Road, covered: readonly [from: number, to: number][] = []) {
  const ends = [0, ...covered.flat(), whole.length];
  let d = "";
  for (let i = 0; i < ends.length; i += 2) {
    const [start, end] = [ends[i], ends[i + 1]];
    const room = end - start;
    const long = Math.floor(room / MARK + 1e-3) * MARK;
    if (long > 0) d += cut(whole, start + (room - long) / 2, end - (room - long) / 2).d;
  }
  return d;
}

/**
 * Three toys are a piece of the road themselves. Each is drawn from the top left
 * corner of its toy, in one line with the rest, because two lines that only touch
 * leave a step where they meet.
 */
type Corner = readonly [x: number, y: number];
/** The ring of twenty-four hours. */
export const ringAt = ([x, y]: Corner) =>
  `M${n(x + 4.5)} ${n(y + 0.5)}a4 4 0 0 1 0 8a4 4 0 0 1 0 -8Z`;
/** Five lanes of a week. Friday first, because the road arrives from the right. */
export const weekAt = ([x, y]: Corner) =>
  `M${n(x + 8.5)} ${n(y - 0.3)}v9.5` +
  "a1 1 0 0 1 -2 0v-7.7a1 1 0 0 0 -2 0v7.7a1 1 0 0 1 -2 0v-7.7a1 1 0 0 0 -2 0v6.7";
/** The arch, which is a gauge. */
export const archAt = ([x, y]: Corner) =>
  `M${n(x)} ${n(y + 6.85)}a1.2 1.2 0 0 0 1.2 -1.2v-1.6a3.55 3.55 0 0 1 7.1 0v1.6a1.2 1.2 0 0 0 1.2 1.2`;

/** How far the road comes in from the left, for screens where the drawing starts later. */
export const LEAD = 24;
const from = (y: number): Spot => ({ x: -1.2 - LEAD, y, angle: 0 });
const [BACK, ON] = [
  [1.65, 180],
  [1.65, -180],
] as const;
/** Down from a straight to the right, and out of it to the left. And the other way round. */
const [TURN, TURN_BACK] = [
  [1.5, 90],
  [1.5, -90],
] as const;

/**
 * Ritase's road: in from the left, back, and on to the right. On a wide screen the
 * last straight is the ground the other toys stand on, past the edge of any screen.
 */
export const DESK_WAY = road(from(0.5), [LEAD + 8.9, BACK, 5.1, ON, 60]);
/** The part that belongs to the toy. It ends on a whole number of markings. */
export const DESK_PIECE = road(from(0.5), [LEAD + 8.9, BACK, 5.1, ON, 2.093]);

/**
 * Heights on a phone, from the top of the page: the toy, and the straights below it.
 * Between two straights stands one work, its name on top.
 */
export const PHONE_TOP = 18.15;
export const PHONE_LANES = { cards: 36.6, scale: 44.8, coins: 57.9, arm: 68.6 };
const { cards, scale, coins, arm } = PHONE_LANES;
const THIRD = PHONE_TOP + 0.5 + 6.6;
/** Where the first five works end, in the middle of the bend after the last one. */
export const PHONE_FIRST = arm + 1.5;
const across = 9.55;
/** There the bends are further apart, and the road goes on past the first five works. */
export const PHONE_WAY = road(from(PHONE_TOP + 0.5), [
  ...[LEAD + 12.1, BACK, 8.3, ON, 9.4],
  ...[TURN, cards - THIRD - 3, TURN, across],
  ...[TURN_BACK, scale - cards - 3, TURN_BACK, across],
  ...[TURN, coins - scale - 3, TURN, across],
  ...[TURN_BACK, arm - coins - 3, TURN_BACK, across],
  TURN,
]);
export const PHONE_PIECE = road(from(0.5), [LEAD + 12.1, BACK, 8.3, ON, 9.4]);
