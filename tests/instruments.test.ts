import { describe, expect, it } from "vitest";
import * as arm from "@/lib/instruments/arm";
import * as garden from "@/lib/instruments/coverage";
import { BEST, BOUNDS, MODELS, rupiah, segmentOf, typicalMiss } from "@/lib/instruments/housing";
import { flip, HALVES, type Machine, MORNING, seen, totals } from "@/lib/instruments/machine";
import { FIRST_MIND, link, linked, place } from "@/lib/instruments/mind";
import * as move from "@/lib/instruments/move";
import * as paragon from "@/lib/instruments/paragon";
import { blasts, GAME_STOPS, WAITS } from "@/lib/instruments/pom";
import { list, RATINGS, spread } from "@/lib/instruments/ratings";
import * as report from "@/lib/instruments/report";
import * as ring from "@/lib/instruments/ring";
import { type Card, DAY, type Grade, newCard, previews, review } from "@/lib/instruments/scheduler";
import { AREAS, type Levels, stage } from "@/lib/instruments/staging";
import {
  clashes,
  COURSES,
  CREDITS,
  FIRST_PICKS,
  MOST_CREDITS,
  type Picks,
} from "@/lib/instruments/timetable";
import { encrypt, onlyLetters } from "@/lib/instruments/vigenere";
import { judge, SHORTEST } from "@/lib/instruments/visit";
import {
  EMPTY,
  FULL,
  net,
  NEXT_DAY,
  reading,
  SCENES,
  SETTLES_AFTER,
  swing,
} from "@/lib/instruments/weighing";
import { DESK_PIECE, DESK_WAY, PHONE_FIRST, PHONE_PIECE, PHONE_WAY } from "@/lib/toys/road";
import schedulerVectors from "./fixtures/scheduler-vectors.json";
import stagingCases from "./fixtures/staging-cases.json";

const { LINK_1_MM: L1, LINK_2_MM: L2 } = arm;
const apart = (a: arm.Point, b: arm.Point) => Math.hypot(a.x - b.x, a.y - b.y);

describe("the arm", () => {
  const grid = Array.from({ length: 41 }, (_, i) => -200 + i * 10);

  it("returns to the target it was given, wherever the target is reachable", () => {
    let reached = 0;
    for (const x of grid)
      for (const y of grid) {
        const s = arm.solve({ x, y }, L1, L2);
        if (!s.reached) continue;
        reached++;
        expect(apart(arm.forward(s.pose, L1, L2).tip, { x, y })).toBeLessThan(0.2);
      }
    expect(reached).toBeGreaterThan(400);
  });

  it("never leaves the joint limits, even for absurd targets", () => {
    for (const x of [...grid, -9999, 9999])
      for (const y of [...grid, -9999, 9999]) {
        const { a1, a2 } = arm.solve({ x, y }, L1, L2).pose;
        expect(a1).toBeGreaterThanOrEqual(arm.J1_MIN);
        expect(a1).toBeLessThanOrEqual(arm.J1_MAX);
        expect(a2).toBeGreaterThanOrEqual(arm.J2_MIN);
        expect(a2).toBeLessThanOrEqual(arm.J2_MAX);
      }
  });

  it("says so when the target is out of reach, and stretches towards it", () => {
    const s = arm.solve({ x: 0, y: 500 }, L1, L2);
    expect(s.reached).toBe(false);
    expect(apart(arm.forward(s.pose, L1, L2).tip, { x: 0, y: L1 + L2 })).toBeLessThan(0.01);
  });

  it("keeps the elbow on the side it was on", () => {
    const target = { x: 20, y: 130 };
    expect(arm.solve(target, L1, L2, { a1: 1, a2: 1 }).pose.a2).toBeGreaterThan(0);
    expect(arm.solve(target, L1, L2, { a1: 1, a2: -1 }).pose.a2).toBeLessThan(0);
  });
});

describe("a planned move", () => {
  const { from, to } = move.START;
  const start = move.tipOf(from);
  const off = (p: arm.Point) =>
    Math.abs((to.x - start.x) * (start.y - p.y) - (start.x - p.x) * (to.y - start.y)) /
    apart(start, to);

  it("keeps the tip on the straight line, and ends where it was sent", () => {
    const plan = move.plan(move.START);
    expect(plan.possible).toBe(true);
    for (const pose of plan.poses) expect(off(move.tipOf(pose))).toBeLessThan(0.5);
    expect(apart(move.tipOf(plan.poses.at(-1)!), to)).toBeLessThan(0.5);
    expect(plan.ms).toBe((plan.poses.length - 1) * move.SAMPLE_MS);
  });

  it("swings off the line when both joints turn evenly", () => {
    const { poses } = move.plan({ ...move.START, mode: "joints" });
    expect(Math.max(...poses.map((p) => off(move.tipOf(p))))).toBeGreaterThan(10);
    expect(apart(move.tipOf(poses.at(-1)!), to)).toBeLessThan(0.5);
  });

  it("refuses a line through the middle, which the arm cannot reach", () => {
    const low = move.within({ x: 120, y: 5 }, 1);
    const from = arm.nearestPose(low, L1, L2, 1);
    expect(move.plan({ mode: "line", side: 1, from, to: { x: -120, y: 5 } }).possible).toBe(false);
  });

  it("moves joint by joint when the elbow has to change sides", () => {
    expect(move.plan({ ...move.START, side: -1 }).flips).toBe(true);
    expect(move.plan(move.START).flips).toBe(false);
  });

  it("starts and ends in the planned poses", () => {
    const plan = move.plan(move.START);
    expect(move.poseAt(plan, 0)).toEqual(plan.poses[0]);
    expect(move.poseAt(plan, 1).a1).toBeCloseTo(plan.poses.at(-1)!.a1, 9);
    expect(move.poseAt(plan, 7)).toEqual(move.poseAt(plan, 1));
  });
});

interface VectorCard extends Omit<Card, "due" | "lastReviewAt"> {
  due: string;
  lastReviewAt: string | null;
}
const decode = (c: VectorCard): Card => ({
  ...c,
  due: Date.parse(c.due),
  lastReviewAt: c.lastReviewAt === null ? null : Date.parse(c.lastReviewAt),
});

describe("the review schedule, against TanoshiGo's own vectors", () => {
  // Seeded cases exercise the interval fuzz, which this port leaves out.
  const cases = schedulerVectors.cases.filter((c) => !("fuzzSeed" in c.input && c.input.fuzzSeed));

  it("covers every state", () => {
    expect([...new Set(cases.map((c) => c.input.card.state))].sort()).toEqual([
      "learning",
      "new",
      "relearning",
      "review",
    ]);
  });

  it.each(cases.map((c) => [`${c.fn}: ${c.name}`, c] as const))("%s", (_name, c) => {
    const card = decode(c.input.card as VectorCard);
    const now = Date.parse(c.input.now);
    if (c.fn === "scheduleReview") {
      const got = review(card, (c.input as { grade: Grade }).grade, now);
      const want = decode((c.expected as unknown as { next: VectorCard }).next);
      for (const key of [
        "state",
        "stepIndex",
        "due",
        "intervalDays",
        "stability",
        "difficulty",
        "reps",
        "lapses",
        "lastReviewAt",
      ] as const) {
        const w = want[key];
        if (typeof w === "number") expect(got[key], key).toBeCloseTo(w, 6);
        else expect(got[key], key).toEqual(w);
      }
    } else {
      const want = c.expected as unknown as Record<Grade, { label: string }>;
      const got = previews(card, now);
      for (const g of Object.keys(got) as Grade[]) expect(got[g]).toBe(want[g].label);
    }
  });

  it("spaces a well-known card further apart every time", () => {
    let card = newCard(0);
    let now = 0;
    const gaps: number[] = [];
    for (let i = 0; i < 6; i++) {
      card = review(card, "good", now);
      gaps.push((card.due - now) / DAY);
      now = card.due;
    }
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b));
  });
});

describe("the maturity level, against the thesis engine's own fixtures", () => {
  it.each(stagingCases.cases.map((c) => [c.title, c] as const))("%s", (_title, c) => {
    expect(stage(c.perPALevels as Levels).tier).toBe(c.expectedTingkat);
  });

  it("names the areas in the way", () => {
    const levels = Object.fromEntries(AREAS.map((a) => [a.key, 4])) as Levels;
    levels.GOV = 2;
    const d = stage(levels);
    expect(d.tier).toBe(3);
    expect(d.missing).toEqual([{ areas: ["MPM", "GOV"], need: 2, level: 3, low: ["GOV"] }]);
  });
});

describe("a visit to the landfill", () => {
  it("is a trip after a stay that is long enough, and keeps its reason otherwise", () => {
    expect(judge(SHORTEST)).toBe("trip");
    expect(judge(SHORTEST - 1)).toBe("short");
    expect(judge()).toBe("left");
  });
});

describe("the weighbridge", () => {
  it("counts an axle once it stands on the deck", () => {
    expect(reading(0, FULL)).toBe(13450);
    expect(reading(9, FULL)).toBe(0);
    const comingIn = [-3, -2.4, -1.6, -0.8, 0].map((x) => reading(x, FULL));
    expect(comingIn).toEqual([...comingIn].sort((a, b) => a - b));
    expect(reading(0, EMPTY)).toBe(6200);
  });

  it("stands still after a while, and swings before that", () => {
    expect(swing(SETTLES_AFTER)).toBe(0);
    expect(Math.abs(swing(0.15))).toBeGreaterThan(0.2);
    // Too small to change the number by the time it is called steady.
    expect(reading(0, FULL, Math.exp(-SETTLES_AFTER * 2.7) * 0.045)).toBeCloseTo(13450, -2);
  });

  it("takes the difference for the load, also when it is the wrong one", () => {
    expect(net(SCENES.printed)).toBe(7250);
    expect(net({ first: FULL.kg, second: NEXT_DAY })).toBe(450);
    expect(net(SCENES.empty)).toBeUndefined();
  });
});

describe("a machine nobody can see", () => {
  const after = (...keys: (keyof Machine["site"])[]) => keys.reduce(flip, MORNING);

  it("is seen working, idling, off or not at all", () => {
    expect(seen(MORNING.site)).toBe("working");
    expect(seen(after("digging").site)).toBe("idling");
    expect(seen(after("engine").site)).toBe("off");
    expect(seen(after("signal").site)).toBe("offline");
  });

  it("does not dig with the engine off", () => {
    expect(after("engine").site.digging).toBe(false);
    expect(after("engine", "digging").site).toMatchObject({ engine: true, digging: true });
  });

  it("fills the day when the messages come in late", () => {
    const silent = after("signal", "digging");
    expect(totals(silent.day).blank).toBe(2);
    const back = flip(silent, "signal");
    expect(totals(back.day).blank).toBe(0);
    expect(back.late).toBe(true);
    expect(totals(back.day).idling).toBe(3);
  });

  it("begins another day when this one is full", () => {
    let m = MORNING;
    for (let i = 0; i < 40; i++) m = flip(m, "sky");
    expect(m.day.length).toBeLessThanOrEqual(HALVES);
  });
});

describe("asking prices", () => {
  it("shows the best model of the paper as the best", () => {
    for (const segment of ["medium", "high"] as const) {
      expect(Math.min(...MODELS.map((m) => m.error[segment]))).toBe(BEST.error[segment]);
      expect(BOUNDS[segment].map(segmentOf)).toEqual([segment, segment]);
    }
    expect(typicalMiss(1e9)).toBeCloseTo(265.3e6);
    expect(typicalMiss(5e9)).toBeCloseTo(730e6);
  });

  it("writes rupiah in words", () => {
    expect([37e6, 999.6e6, 1e9, 4.25e9, 10e9].map(rupiah)).toEqual([
      "Rp 37 million",
      "Rp 1000 million",
      "Rp 1 billion",
      "Rp 4.3 billion",
      "Rp 10 billion",
    ]);
  });
});

describe("the ratings of the study", () => {
  it("lie closer together where they were counted", () => {
    const both = RATINGS.filter((r) => r.counted.length > 1);
    expect(both).toHaveLength(3);
    for (const r of both) expect(spread(r.counted), r.name).toBeLessThan(spread(r.chosen));
    expect(list([5, 2, 3, 2])).toBe("5,\u00a02,\u00a03\u00a0and\u00a02");
  });
});

describe("a monthly report", () => {
  const checking: report.Report = { ...report.DRAFT, stage: "checking" };
  const all = (to: report.Answer) =>
    report.ATTACHMENTS.reduce((r, _, i) => report.answer(r, i, to), checking);

  it("cannot be closed while an answer is missing", () => {
    expect(report.close(checking)).toBe(checking);
    expect(report.close(all("yes")).stage).toBe("accepted");
  });

  it("goes back after one refusal, and keeps the other answers", () => {
    const back = report.close(report.answer(all("yes"), 3, "no"));
    expect(back.stage).toBe("returned");
    const again = report.replace(back, 3);
    expect(report.unanswered(again)).toBe(1);
    expect(again.replaced).toEqual([3]);
  });
});

describe("a semester", () => {
  it("starts with three clashes and can be made to fit", () => {
    expect(clashes(FIRST_PICKS)).toHaveLength(3);
    expect(CREDITS).toBeLessThanOrEqual(MOST_CREDITS);
    const every = COURSES.reduce<Picks[]>(
      (all, c) => all.flatMap((p) => c.classes.map((_, i) => [...p, i])),
      [[]],
    );
    expect(every.filter((p) => clashes(p).length === 0).length).toBeGreaterThan(0);
  });
});

describe("rings", () => {
  it("fly from the rollers to just above the pole", () => {
    for (const pole of ring.POLES) {
      expect(ring.flight(pole, 0)).toEqual(ring.MOUTH);
      const end = ring.flight(pole, 1);
      expect(end.x).toBeCloseTo(pole.x);
      expect(end.y).toBeGreaterThan(pole.height);
    }
  });

  it("start a new pile when the pole is full", () => {
    let t = ring.NO_THROWS;
    const full = ring.room(ring.POLES[0]);
    for (let i = 0; i < full; i++) t = ring.throwAt(t, 0);
    expect(t.rings).toEqual([full, 0, 0]);
    expect(ring.throwAt(t, 0).rings).toEqual([1, 0, 0]);
  });
});

describe("the price of a degree", () => {
  it("never falls, and pops never make it higher", () => {
    for (const { costs } of paragon.CASES) expect(costs).toEqual([...costs].sort((a, b) => a - b));
    for (let i = 1; i < paragon.CASES.length; i++)
      paragon.CASES[i - 1].costs.forEach((cost, d) =>
        expect(paragon.CASES[i].costs[d]).toBeLessThanOrEqual(cost),
      );
  });

  it("stops where money alone stops helping", () => {
    expect(paragon.CASES.map((c) => c.costs.length)).toEqual([65, 68, 76, 84]);
  });

  it("is the same on the road as in the table", () => {
    paragon.CASES.forEach(({ costs }, i) => {
      const r = paragon.roadOf(i);
      expect(paragon.costOn(r, 1)).toBe(costs[0]);
      expect(paragon.costOn(r, costs.length)).toBeCloseTo(costs.at(-1)!, 4);
      // The road has fewer points than there are degrees, so a little is lost between them.
      expect(Math.abs(paragon.costOn(r, 40) / costs[39] - 1)).toBeLessThan(0.005);
    });
  });
});

describe("the garden", () => {
  const { COLUMNS, coverage, FIRST_PIECES, PLANTS, press, reach, ROWS, SHAPES } = garden;
  const missed = (pieces: garden.Piece[]) => {
    const cover = coverage(pieces);
    return PLANTS.filter((t) => !cover[t]).length;
  };

  it("begins with half of the plants missed", () => {
    expect(PLANTS).toHaveLength(16);
    expect(missed(FIRST_PIECES)).toBe(8);
  });

  it("needs three shapes, as the page says", () => {
    const shapes = Object.keys(SHAPES) as garden.Shape[];
    const free = Array.from({ length: COLUMNS * ROWS }, (_, t) => t).filter(
      (t) => !PLANTS.includes(t),
    );
    const sets = free.flatMap((tile) => shapes.map((shape) => new Set(reach({ tile, shape }))));
    const plantsOf = sets.map((s) =>
      PLANTS.reduce((bits, t, i) => (s.has(t) ? bits | (1 << i) : bits), 0),
    );
    const all = (1 << PLANTS.length) - 1;
    const useful = [...new Set(plantsOf)];
    expect(useful.some((a) => useful.some((b) => (a | b) === all))).toBe(false);
    expect(useful.some((a) => useful.some((b) => useful.some((c) => (a | b | c) === all)))).toBe(
      true,
    );
  });

  it("puts a shape down, takes it away, and leaves the plants alone", () => {
    const one = press([], 0, "square");
    expect(one).toEqual([{ tile: 0, shape: "square" }]);
    expect(press(one, 0, "diamond")).toEqual([]);
    expect(press(one, PLANTS[0], "square")).toBe(one);
    for (const shape of ["square", "diamond"] as const)
      expect(reach({ tile: 4 * COLUMNS + 6, shape })).toHaveLength(24);
  });
});

describe("small things", () => {
  it("blasts more often with every level", () => {
    expect(WAITS).toEqual([...WAITS].sort((a, b) => b - a));
    expect([1, GAME_STOPS, WAITS.length].map((l) => blasts(l).length)).toEqual([1, 3, 30]);
  });

  it("encrypts the textbook example", () => {
    expect(encrypt("ATTACKATDAWN", "LEMON")).toBe("LXFOPVEFRNHR");
    expect(encrypt("NOTHING", "")).toBe("NOTHING");
    expect(onlyLetters("Meet me, at 9!")).toBe("MEETMEAT");
  });

  it("links two ideas once, and never one to itself", () => {
    const more = link(FIRST_MIND, 4, 3);
    expect(more.links.at(-1)).toEqual([3, 4]);
    expect(linked(more, 4, 3)).toBe(true);
    expect(link(more, 3, 4)).toBe(more);
    expect(link(more, 2, 2)).toBe(more);
    expect(place(more, 0, 0.1, 0.2).nodes[0]).toMatchObject({ x: 0.1, y: 0.2 });
  });
});

describe("the road", () => {
  it("has no gaps, and turns no faster than its bends", () => {
    const step = 0.05;
    for (const r of [DESK_WAY, PHONE_WAY])
      for (let s = step; s < r.length; s += step) {
        const [a, b] = [r.at(s - step), r.at(s)];
        expect(apart(a, b)).toBeLessThan(step * 1.01);
        expect(Math.abs(a.angle - b.angle)).toBeLessThan(3);
      }
  });

  it("comes in from the left and is level again where the next piece begins", () => {
    expect(DESK_PIECE.at(DESK_PIECE.length)).toMatchObject({ angle: 0 });
    expect(DESK_PIECE.at(DESK_PIECE.length).y).toBeCloseTo(7.1);
    expect(PHONE_PIECE.at(PHONE_PIECE.length).y).toBeCloseTo(7.1);
    // Down on the right, on to the smaller works.
    const end = PHONE_WAY.at(PHONE_WAY.length);
    expect([end.x, end.y, end.angle]).toEqual([
      expect.closeTo(13.5),
      expect.closeTo(PHONE_FIRST),
      expect.closeTo(90),
    ]);
  });

  it("ends the first piece on a whole number of markings", () => {
    const marks = DESK_PIECE.length / 0.58;
    expect(marks).toBeCloseTo(Math.round(marks), 2);
  });
});
