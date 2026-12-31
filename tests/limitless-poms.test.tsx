import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Limits } from "@/components/instruments/Limits";
import { BOONS, GAME_STOPS, RARITIES, WAITS } from "@/lib/instruments/pom";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

describe("five boons past their limit", () => {
  beforeEach(() => useInstrumentStore.setState({}, true));
  const last = (name: string) => BOONS.find((b) => b.name === name)!;

  it("agrees with the levels of the first drawing", () => {
    const { stops, more } = last("Volcanic Strike");
    const heroic = stops[RARITIES.indexOf("Heroic")];
    expect(heroic).toBe(GAME_STOPS);
    expect(heroic + more).toBe(WAITS.length);
  });

  it("agrees with the rules of the mod about the levels it adds", () => {
    // The game shows one decimal. A level counts as long as that still changes.
    let [seconds, shown, levels] = [2, "2.0", 0];
    for (;;) {
      seconds = Math.max(0.2, seconds * 0.75);
      if (seconds.toFixed(1) === shown) break;
      shown = seconds.toFixed(1);
      levels++;
    }
    for (const { god, more } of BOONS) expect(more).toBe(god === "Hera" ? 5 - 1 : levels);
  });

  it("says both levels in words for the rarity that is chosen", () => {
    render(<Limits />);
    expect(screen.getByRole("radio", { name: "Heroic" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Common" }));
    expect(screen.getAllByRole("listitem")[4]).toHaveTextContent(
      "Born Gain Hera: the game stops at level 15, the mod at level 19",
    );
  });
});
