/**
 * What every degree of one Paragon costs, for four amounts of pops.
 *
 * Worked out with the planner's own solver (version 1.2, game data 58.1) for one
 * case: Apex Plasma Master, Medium difficulty, one player, and the three top
 * towers already owned. A list ends at the last degree that money can reach, and
 * `more` is how many more pops the degree after it needs.
 */

import CASES from "./paragon-costs.json";

export { CASES };
/** The highest degree there is. */
export const TOP = 100;
/** Dollars at the top edge of the drawing. */
export const CEILING = 800_000;

/** A place along a road: how far, and what it costs to get there. */
export interface Spot {
  degree: number;
  cost: number;
}

const POINTS = 60;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The road of one case, always in as many points, so that one can bend into another. */
export function roadOf(at: number): Spot[] {
  const { costs } = CASES[at];
  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const degree = mix(1, costs.length, i / POINTS);
    const below = Math.floor(degree);
    return {
      degree,
      cost: mix(costs[below - 1], costs[below] ?? costs[below - 1], degree - below),
    };
  });
}

export const bend = (from: Spot[], to: Spot[], k: number): Spot[] =>
  from.map((p, i) => ({
    degree: mix(p.degree, to[i].degree, k),
    cost: mix(p.cost, to[i].cost, k),
  }));

/** What a degree costs on a road, also on one that is still bending. */
export function costOn(road: Spot[], degree: number) {
  const next = road.findIndex((p) => p.degree >= degree);
  if (next < 1) return next ? road[road.length - 1].cost : road[0].cost;
  const [a, b] = [road[next - 1], road[next]];
  return mix(a.cost, b.cost, (degree - a.degree) / (b.degree - a.degree));
}

/** The case and the degree the visitor is looking at. */
export interface Aim {
  pops: number;
  degree: number;
}
export const FIRST_AIM: Aim = { pops: 0, degree: 40 };
