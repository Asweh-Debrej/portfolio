/**
 * What becomes of a truck that comes to the landfill, by the rule Ritase uses: in
 * through the gate, long enough inside, and out again. Anything else is kept as well,
 * with the reason why it is not a trip.
 */
export type Verdict = "trip" | "short" | "left";

/** The shortest stay that counts, in minutes. In Ritase it is a setting of the landfill. */
export const SHORTEST = 5;

/** `minutes` inside, or nothing for a truck that never went in. */
export const judge = (minutes?: number): Verdict =>
  minutes === undefined ? "left" : minutes >= SHORTEST ? "trip" : "short";
