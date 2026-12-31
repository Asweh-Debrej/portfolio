/**
 * What an office can tell about a machine it cannot see.
 *
 * Written from the rules of the monitoring system, in a simpler form. The engine
 * counts as running when the ignition says so or the battery is at 26 volts or
 * more. Silence counts as offline after 10 minutes with the engine on and after
 * 70 with it off. Records sent late fill the day and leave the state alone.
 */

/** How things are at the machine. */
export interface Site {
  engine: boolean;
  digging: boolean;
  /** The tracker can read the ignition. */
  wired: boolean;
  /** It has a view of the satellites. */
  sky: boolean;
  /** Its messages get through. */
  signal: boolean;
}

export type Doing = "working" | "idling" | "off";
export type Seen = Doing | "offline";

/** Half an hour of the day, and whether anyone has heard about it. */
export interface Half {
  doing: Doing;
  heard: boolean;
}

export interface Machine {
  site: Site;
  day: Half[];
  /** Records held back by the tracker have just come in. */
  late: boolean;
}

export const OPENS = 6;
export const HALVES = 24;

const doing = (s: Site): Doing => (!s.engine ? "off" : s.digging ? "working" : "idling");

export const seen = (s: Site): Seen => (s.signal ? doing(s) : "offline");

/** A morning: parked, warming up, then two hours of work. */
export const MORNING: Machine = {
  site: { engine: true, digging: true, wired: true, sky: true, signal: true },
  day: (["off", "idling", "working", "working", "working", "working"] as Doing[]).map((d) => ({
    doing: d,
    heard: true,
  })),
  late: false,
};

/** Flips one switch at the machine. Half an hour goes by in the new state. */
export function flip({ site, day }: Machine, key: keyof Site): Machine {
  const next = { ...site, [key]: !site[key] };
  if (key === "engine" && !next.engine) next.digging = false;
  if (key === "digging" && next.digging) next.engine = true;
  const back = key === "signal" && next.signal;
  const so = day.length >= HALVES ? [] : day;
  return {
    site: next,
    day: [
      ...(back ? so.map((h) => ({ ...h, heard: true })) : so),
      { doing: doing(next), heard: next.signal },
    ],
    late: back && so.some((h) => !h.heard),
  };
}

/** Half hours of the day in each state. `blank` is the time nobody has heard about. */
export function totals(day: Half[]) {
  const sum = { working: 0, idling: 0, off: 0, blank: 0 };
  for (const h of day) sum[h.heard ? h.doing : "blank"]++;
  return sum;
}

/** "2 h 30", "30 min" */
export const hours = (halves: number) =>
  halves < 2 ? `${halves * 30} min` : `${Math.floor(halves / 2)} h${halves % 2 ? " 30" : ""}`;
