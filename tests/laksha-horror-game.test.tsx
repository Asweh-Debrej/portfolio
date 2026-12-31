import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Flashlight } from "@/components/instruments/Flashlight";
import { firstLamp, inStill, lit, onStage, STATUE, THINGS } from "@/lib/instruments/light";

const still = { w: 1600, h: 994 };
const stages = { window: { w: 829, h: 405 }, phone: { w: 390, h: 340 }, whole: { w: 800, h: 497 } };

describe("the light in the hall", () => {
  it("finds the statue in the same place on every stage", () => {
    for (const stage of Object.values(stages))
      expect(onStage(STATUE, stage, still)).toEqual(STATUE);
  });

  it("knows where a thing of the still is, there and back", () => {
    for (const stage of Object.values(stages))
      for (const { at, name } of THINGS) {
        const back = inStill(onStage(at, stage, still), stage, still);
        expect(back.x).toBeCloseTo(at.x);
        expect(back.y).toBeCloseTo(at.y);
        expect(lit(onStage(at, stage, still), stage, still)).toBe(name);
      }
  });

  it("comes from a lamp that can be seen", () => {
    expect(firstLamp(stages.window, still).x).toBeLessThan(0.1);
    // A phone shows the middle of the still, and only the lamp at the back.
    expect(firstLamp(stages.phone, still).x).toBeGreaterThan(0.8);
    expect(firstLamp(stages.phone, still).x).toBeLessThan(1);
  });
});

describe("the flashlight", () => {
  beforeEach(() => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query.includes("reduce"), media: query }) as unknown as MediaQueryList,
    );
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(829);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(405);
  });
  afterEach(() => vi.restoreAllMocks());

  it("moves with the arrow keys, says what it shows and stays in the hall", () => {
    render(<Flashlight />);
    const light = screen.getByRole("slider");
    expect(light).toHaveAttribute("aria-valuetext", "The statue");
    for (let i = 0; i < 4; i++) fireEvent.keyDown(light, { key: "ArrowLeft" });
    for (let i = 0; i < 2; i++) fireEvent.keyDown(light, { key: "ArrowUp" });
    expect(light).toHaveAttribute("aria-valuenow", "26");
    for (let i = 0; i < 20; i++) fireEvent.keyDown(light, { key: "ArrowLeft" });
    expect(light).toHaveAttribute("aria-valuenow", "0");
    expect(light).toHaveAttribute("aria-valuetext", "A lamp on the left wall");
  });
});
