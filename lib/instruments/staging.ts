/**
 * The staging rule from the SPBE Maturity Toolkit: thirteen practice areas in,
 * one maturity level out.
 *
 * Ported from the thesis engine, with the conditions as data instead of a chain
 * of branches so the page can list what is missing. A level is reached when all
 * of its conditions hold; nothing is averaged. `tests/staging.test.ts` runs the
 * engine's own fixtures against this file.
 */

/** `name` is the official term, `plain` is what it comes down to. */
export const CORE = [
  { key: "TS", name: "Technical Solution", plain: "Design and code" },
  { key: "RDM", name: "Requirements Development and Management", plain: "Requirements" },
  { key: "VV", name: "Verification and Validation", plain: "Testing" },
  { key: "PI", name: "Product Integration", plain: "Integration" },
  { key: "PLAN", name: "Planning", plain: "Planning" },
  { key: "CM", name: "Configuration Management", plain: "Version control" },
] as const;

export const SUPPORTING = [
  { key: "PQA", name: "Process Quality Assurance", plain: "Process checks" },
  { key: "MC", name: "Monitor and Control", plain: "Progress tracking" },
  { key: "CAR", name: "Causal Analysis and Resolution", plain: "Root causes" },
  { key: "MPM", name: "Managing Performance and Measurement", plain: "Measurement" },
  { key: "PCM", name: "Process Change Management", plain: "Improvement" },
  { key: "GOV", name: "Governance", plain: "Governance" },
  { key: "II", name: "Implementation Infrastructure", plain: "Tools and support" },
] as const;

export const AREAS = [...CORE, ...SUPPORTING];
export type AreaKey = (typeof AREAS)[number]["key"];
export type Levels = Partial<Record<AreaKey, number>>;
export type Tier = 1 | 2 | 3 | 4 | 5;

/** The levels of Permenpan RB 59/2020, in English. */
export const TIER_NAMES: Record<Tier, string> = {
  1: "Initial",
  2: "Managed",
  3: "Defined",
  4: "Measured",
  5: "Optimum",
};

interface Condition {
  areas: readonly AreaKey[];
  /** How many of `areas` must be at `level` or above. */
  need: number;
  level: number;
}

const core = CORE.map((a) => a.key);
const supporting = SUPPORTING.map((a) => a.key);

const all = (areas: readonly AreaKey[], level: number): Condition => ({
  areas,
  need: areas.length,
  level,
});
const some = (areas: readonly AreaKey[], need: number, level: number): Condition => ({
  areas,
  need,
  level,
});

export const CONDITIONS: Record<2 | 3 | 4 | 5, Condition[]> = {
  2: [all(core, 1), some(core, 4, 2)],
  3: [all(core, 2), some(core, 4, 3), some(supporting, 3, 2)],
  4: [all(core, 3), some(core, 3, 4), all(["MPM", "GOV"], 3)],
  5: [all(core, 4), some(core, 3, 5), all(["CAR", "MPM", "PCM"], 4)],
};

export interface Unmet extends Condition {
  /** Areas still below the condition's level. */
  low: AreaKey[];
}

function unmet(levels: Levels, tier: 2 | 3 | 4 | 5): Unmet[] {
  return CONDITIONS[tier].flatMap((c) => {
    const low = c.areas.filter((a) => (levels[a] ?? 0) < c.level);
    return c.areas.length - low.length >= c.need ? [] : [{ ...c, low }];
  });
}

/** Every area has to get there, as opposed to a number of them. */
export const isForAll = (c: Condition) => c.need === c.areas.length;

const COUNTS = ["", "one", "two", "three", "four", "five", "six"];
const PLAIN = Object.fromEntries(AREAS.map((a) => [a.key, a.plain]));
const list = (words: string[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** One unmet condition in words: "Testing at 2", "two more core areas at 3". */
export function inWords(u: Unmet): string {
  if (isForAll(u))
    return `${u.low.length > 3 ? "every core area" : list(u.low.map((a) => PLAIN[a]))} at ${u.level}`;
  const more = u.need - (u.areas.length - u.low.length);
  return `${COUNTS[more]} more ${u.areas === core ? "core" : "supporting"} area${more > 1 ? "s" : ""} at ${u.level}`;
}

export interface Decision {
  tier: Tier;
  /** What stands between this tier and the next one. Empty at tier 5. */
  missing: Unmet[];
}

export function stage(levels: Levels): Decision {
  // Highest first, exactly like the source: each tier is judged on its own
  // conditions, not on whether the tier below it holds.
  for (const tier of [5, 4, 3, 2] as const) {
    if (unmet(levels, tier).length === 0) {
      return { tier, missing: tier === 5 ? [] : unmet(levels, (tier + 1) as 3 | 4 | 5) };
    }
  }
  return { tier: 1, missing: unmet(levels, 2) };
}
