import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OneTraining } from "@/components/instruments/OneTraining";
import { COMPETENCIES, NARROW, reached, WIDE } from "@/lib/instruments/training";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

beforeEach(() => {
  useInstrumentStore.setState({}, true);
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches: query.includes("reduce"), media: query }) as unknown as MediaQueryList,
  );
});

const names = (rows: number[]) => rows.map((i) => COMPETENCIES[i].name);

describe("one training", () => {
  it("counts for one competency in the first model and for three in the rebuilt one", () => {
    expect(names(reached("first"))).toEqual(["Audit technique"]);
    expect(names(reached("rebuilt"))).toEqual([
      "Audit planning",
      "Audit technique",
      "Risk management",
    ]);
  });

  it("has a line to the middle of the row of each competency it serves", () => {
    for (const lines of [WIDE, NARROW]) {
      expect([...new Set(lines.map((l) => l.to))]).toEqual(reached("rebuilt"));
      // The last piece of every row runs straight on to the right.
      for (const { to, d } of lines) {
        const [x, y] = d.split("L").at(-1)!.split(" ").map(Number);
        expect(x).toBeGreaterThan(8);
        expect([to - 0.5, to + 0.5]).toContain(y);
      }
    }
    expect(WIDE.map((l) => Number(l.d.split(" ").at(-1)))).toEqual([0.5, 1.5, 2.5]);
  });

  it("links the competencies when the switch moves", async () => {
    const user = userEvent.setup();
    render(<OneTraining />);
    const linked = () =>
      screen.getAllByRole("listitem").filter((li) => li.textContent!.includes("linked")).length;
    expect(screen.getByRole("radio", { name: "Revised model" })).toBeChecked();
    expect(linked()).toBe(3);

    await user.click(screen.getByRole("radio", { name: "Original model" }));
    expect(linked()).toBe(1);
    expect(screen.getByRole("radio", { name: "Original model" })).toHaveAccessibleDescription(
      /stored as a competency/,
    );
  });
});
