import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Orbs } from "@/components/instruments/Orbs";
import { FIRST_MIND } from "@/lib/instruments/mind";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

describe("the mind map", () => {
  beforeEach(() => {
    useInstrumentStore.setState({}, true);
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query.includes("reduce"), media: query }) as unknown as MediaQueryList,
    );
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(690);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(180);
  });
  afterEach(() => vi.restoreAllMocks());

  it("has three colours at most, and keeps yellow for the one that is held", () => {
    const colours = new Set(FIRST_MIND.nodes.map((n) => n.color));
    expect(colours.size).toBeLessThanOrEqual(3);
    expect(colours).not.toContain("#ffd01f");
  });

  it("joins two ideas that touch, and starts over without losing the focus", () => {
    render(<Orbs />);
    const snacks = screen.getByRole("button", { name: "Snacks, not connected" });
    snacks.focus();
    for (let i = 0; i < 12; i++) fireEvent.keyDown(snacks, { key: "ArrowUp" });
    expect(snacks).toHaveAccessibleName("Snacks, connected to Visitors");

    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(snacks).toHaveAccessibleName("Snacks, not connected");
    expect(screen.queryByRole("button", { name: "Start over" })).toBeNull();
    expect(screen.getByRole("button", { name: /^Open day/ })).toHaveFocus();
  });
});
