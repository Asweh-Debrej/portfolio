/**
 * How the answers of an application become a message to the coach.
 *
 * A shorter version of what vengeancestrength.com does, in its own words: one goal, one
 * level and training at a gym. The question at the end depends on the answers as well.
 */

export const FOCUS = {
  squat: {
    label: "Squat",
    phrase: "my squat",
    note: "I lose depth on the last two reps of most sets.",
  },
  bench: {
    label: "Bench press",
    phrase: "my bench press",
    note: "My touch point changes as I get tired.",
  },
  deadlift: {
    label: "Deadlift",
    phrase: "my deadlift",
    note: "I get stuck getting the bar off the floor.",
  },
  meet: {
    label: "Meet prep",
    phrase: "preparing for a meet",
    note: "It would be my first one.",
  },
} as const;
export type Focus = keyof typeof FOCUS;

export const PLANS = {
  initiation: { label: "1 month", asks: "The Initiation (1 month, $300)" },
  standard: { label: "3 months", asks: "The Standard (3 months, $750)" },
  ascension: { label: "6 months", asks: "The Ascension (6 months, $1,250)" },
  undecided: { label: "Help me choose", asks: undefined },
} as const;
export type Plan = keyof typeof PLANS;

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export interface Answers {
  focus: Focus;
  /** Which days of the week, Monday is 0. Never empty. */
  days: number[];
  plan: Plan;
}

export const HANNA: Answers = { focus: "squat", days: [0, 2, 5], plan: "standard" };

/** A day more or a day less. Nobody can apply without a day to train on. */
export function toggleDay({ days }: Answers, day: number): number[] {
  if (!days.includes(day)) return [...days, day].sort((a, b) => a - b);
  return days.length > 1 ? days.filter((d) => d !== day) : days;
}

const listed = (words: string[]) =>
  words.length < 3
    ? words.join(" and ")
    : `${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}`;

export const trainsOn = (days: number[]) =>
  days.length === DAYS.length ? "every day" : `on ${listed(days.map((d) => `${DAYS[d]}s`))}`;

/** What is most useful to ask, given everything else. */
export function question({ focus, days, plan }: Answers): string {
  if (focus === "meet") return "How far ahead of a meet should we start working together?";
  if (days.length === 2 && plan !== "undecided")
    return `If I send a video on ${DAYS[days[0]]}, could you review it before I train again on ${DAYS[days[1]]}?`;
  if (days.length === 1) return "What would you prioritize if I can only train once a week?";
  return plan === "undecided"
    ? "Would a program I follow myself be enough, or would I benefit from weekly feedback?"
    : "How would weekly feedback work with my schedule?";
}
