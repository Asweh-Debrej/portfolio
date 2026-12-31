import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Garden } from "@/components/instruments/Garden";
import { apart, COLUMNS } from "@/lib/instruments/coverage";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

describe("the garden of the range planner", () => {
  beforeEach(() => useInstrumentStore.setState({}, true));
  const plants = (container: HTMLElement, state: string) =>
    container.querySelectorAll(`[data-plant="${state}"]`).length;

  it("marks a missed plant by more than the colour of its tile", async () => {
    const { container } = render(<Garden />);
    expect(plants(container, "missed")).toBe(8);
    expect(plants(container, "covered")).toBe(8);
    // Down to the middle of the bed at the bottom left, and a diamond among its four plants.
    screen.getByRole("application").focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowLeft>4/}{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Column 3, row 7: a diamond stands here");
    expect(plants(container, "missed")).toBe(4);
  });

  it("lets a change spread from the tile that was pressed", async () => {
    const { container } = render(<Garden />);
    const tiles = container.querySelectorAll<HTMLElement>(".garden-field i");
    expect(tiles[0].style.getPropertyValue("--away")).toBe("");
    screen.getByRole("application").focus();
    await userEvent.keyboard("{ArrowUp}{Enter}");
    expect(tiles[3 * COLUMNS + 6].style.getPropertyValue("--away")).toBe("0");
    expect(tiles[0].style.getPropertyValue("--away")).toBe("6");
    expect(apart(0, COLUMNS * 2 + 1)).toBe(2);
  });

  it("gives the focus back to the field when the way to start over goes away", async () => {
    render(<Garden />);
    const field = screen.getByRole("application");
    field.focus();
    await userEvent.keyboard("{ArrowUp}{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(screen.queryByRole("button", { name: "Start over" })).toBeNull();
    expect(field).toHaveFocus();
  });
});
