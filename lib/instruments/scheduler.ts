/**
 * TanoshiGo's review scheduler: an Anki-style state machine over FSRS-4.5.
 *
 * Ported from the product's shared package. Left out: the SM-2 fallback and the
 * leech counter, neither of which this page can reach. `tests/scheduler.test.ts`
 * runs the product's own test vectors against this file.
 */

export type Grade = "again" | "hard" | "good" | "easy";
export const GRADES: readonly Grade[] = ["again", "hard", "good", "easy"];

export type CardState = "new" | "learning" | "review" | "relearning";

export interface Card {
  state: CardState;
  stepIndex: number;
  /** Epoch milliseconds. */
  due: number;
  intervalDays: number;
  stability: number | null;
  difficulty: number | null;
  reps: number;
  lapses: number;
  lastReviewAt: number | null;
}

export const MINUTE = 60_000;
export const DAY = 86_400_000;

const LEARNING_STEPS = [1, 10];
const RELEARNING_STEPS = [10];
const GRADUATING_DAYS = 1;
const EASY_DAYS = 4;
const MAX_DAYS = 36_500;
const RETENTION = 0.9;

// FSRS-4.5 published default weights.
const W = [
  0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234, 1.616, 0.1544, 1.0824, 1.9813,
  0.0953, 0.2975, 2.2042, 0.2407, 2.9466, 0.5034, 0.6567,
] as const;
const DECAY = -0.5;
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;

const RATING: Record<Grade, 1 | 2 | 3 | 4> = { again: 1, hard: 2, good: 3, easy: 4 };

export function newCard(now: number): Card {
  return {
    state: "new",
    stepIndex: 0,
    due: now,
    intervalDays: 0,
    stability: null,
    difficulty: null,
    reps: 0,
    lapses: 0,
    lastReviewAt: null,
  };
}

/** Probability of recall `elapsedDays` after a review that left `stability`. */
export function recall(elapsedDays: number, stability: number): number {
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

const clampDifficulty = (d: number) => Math.min(10, Math.max(1, d));
const seedDifficulty = (rating: number) =>
  clampDifficulty(W[4] - Math.exp(W[5] * (rating - 1)) + 1);

function intervalFor(stability: number): number {
  const days = (Math.max(0.1, stability) / FACTOR) * (Math.pow(RETENTION, 1 / DECAY) - 1);
  return Math.min(MAX_DAYS, Math.max(1, Math.round(days)));
}

function updateMemory(card: Card, grade: Grade, now: number) {
  const rating = RATING[grade];
  if (card.stability === null || card.difficulty === null) {
    return { stability: Math.max(0.1, W[rating - 1]), difficulty: seedDifficulty(rating) };
  }
  const elapsed = card.lastReviewAt === null ? 0 : Math.max(0, (now - card.lastReviewAt) / DAY);
  const r = recall(elapsed, card.stability);
  const d = clampDifficulty(
    W[7] * seedDifficulty(3) + (1 - W[7]) * (card.difficulty - W[6] * (rating - 3)),
  );
  const s = card.stability;
  const stability =
    rating === 1
      ? W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14])
      : s *
        (1 +
          Math.exp(W[8]) *
            (11 - d) *
            Math.pow(s, -W[9]) *
            (Math.exp((1 - r) * W[10]) - 1) *
            (rating === 2 ? W[15] : 1) *
            (rating === 4 ? W[16] : 1));
  return { stability: Math.max(0.1, stability), difficulty: d };
}

function toReview(next: Card, days: number, now: number) {
  next.state = "review";
  next.stepIndex = 0;
  next.intervalDays = Math.min(MAX_DAYS, Math.max(1, days));
  next.due = now + next.intervalDays * DAY;
}

function toStep(next: Card, steps: number[], index: number, now: number) {
  next.stepIndex = index;
  next.due = now + steps[index] * MINUTE;
}

/** Apply one grade. Pure: returns a new card. */
export function review(card: Card, grade: Grade, now: number): Card {
  const next: Card = { ...card, lastReviewAt: now };

  if (card.state === "new" || card.state === "learning") {
    // Memory is seeded by the first grade ever and never touched by a step.
    if (card.stability === null) Object.assign(next, updateMemory(card, grade, now));
    next.state = "learning";
    const step = Math.min(card.state === "new" ? 0 : card.stepIndex, LEARNING_STEPS.length - 1);
    const target = grade === "again" ? 0 : grade === "hard" ? step : step + 1;
    if (grade === "easy" || target >= LEARNING_STEPS.length) {
      next.reps = card.reps + 1;
      const floor = grade === "easy" ? EASY_DAYS : GRADUATING_DAYS;
      toReview(next, Math.max(floor, intervalFor(next.stability ?? 0)), now);
    } else {
      toStep(next, LEARNING_STEPS, target, now);
      next.intervalDays = LEARNING_STEPS[target] / 1440;
    }
    return next;
  }

  if (card.state === "review") {
    Object.assign(next, updateMemory(card, grade, now));
    if (grade === "again") {
      next.lapses = card.lapses + 1;
      next.reps = 0;
      next.state = "relearning";
      toStep(next, RELEARNING_STEPS, 0, now);
    } else {
      next.reps = card.reps + 1;
      toReview(next, intervalFor(next.stability ?? 0), now);
    }
    return next;
  }

  // Relearning walks its steps; the lapse has already moved the memory.
  const step = Math.min(card.stepIndex, RELEARNING_STEPS.length - 1);
  const target = grade === "again" ? 0 : grade === "hard" ? step : step + 1;
  if (grade === "easy" || target >= RELEARNING_STEPS.length) {
    next.reps = card.reps + 1;
    toReview(next, intervalFor(card.stability ?? 0), now);
  } else {
    toStep(next, RELEARNING_STEPS, target, now);
  }
  return next;
}

/** Compact label for the wait a grade would cause: 10m, 3d, 2mo, 1y. */
export function waitLabel(ms: number): string {
  const minutes = ms / MINUTE;
  const at = (n: number) => Math.max(1, Math.round(n));
  if (minutes < 60) return `${at(minutes)}m`;
  const hours = minutes / 60;
  if (hours < 24) return `${at(hours)}h`;
  const days = hours / 24;
  if (days < 31) return `${at(days)}d`;
  const months = days / 30.44;
  if (months < 12) return `${at(months)}mo`;
  return `${Math.max(1, Math.round((days / 365.25) * 10) / 10)}y`;
}

/** What each button would do to this card right now. */
export function previews(card: Card, now: number): Record<Grade, string> {
  const label = (g: Grade) => waitLabel(Math.max(0, review(card, g, now).due - now));
  return { again: label("again"), hard: label("hard"), good: label("good"), easy: label("easy") };
}

export interface Step {
  grade: Grade;
  at: number;
  card: Card;
}

/** Replays a list of grades, each one given at the moment the card came due. */
export function replay(grades: Grade[]): Step[] {
  const steps: Step[] = [];
  let card = newCard(0);
  let now = 0;
  for (const grade of grades) {
    card = review(card, grade, now);
    steps.push({ grade, at: now, card });
    now = card.due;
  }
  return steps;
}
