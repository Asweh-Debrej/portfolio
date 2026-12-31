import { describe, expect, it } from "vitest";
import { IDEAS, WORTH } from "@/lib/instruments/ideas";

describe("the survey among students", () => {
  it("gives the averages that the thesis prints, for all but the late calendar", () => {
    for (const { name, score, answers } of IDEAS) {
      if (name.startsWith("Shared calendar")) continue;
      const people = answers.reduce((a, b) => a + b);
      const mean = answers.reduce((sum, n, i) => sum + n * WORTH[i], 0) / people;
      expect(mean, name).toBeCloseTo(score, 2);
    }
  });

  it("is in the order of the averages", () => {
    const scores = IDEAS.map((i) => i.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });
});
