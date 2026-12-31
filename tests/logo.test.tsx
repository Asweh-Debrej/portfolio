import { existsSync, readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/Logo";

const drawing = (file: string) => {
  const svg = readFileSync(file, "utf8");
  return {
    box: svg.match(/viewBox="([^"]+)"/)![1],
    paths: [...svg.matchAll(/ d="([^"]+)"/g)].map(([, d]) => d),
  };
};

// `npm run gen:logo` makes the copies, see `docs/logo.md`.
describe("the logo", () => {
  it("is drawn beside the name as it is in brand/", () => {
    const { container } = render(<Logo />);
    const svg = container.querySelector("svg")!;
    const { box, paths } = drawing("brand/mark-small.svg");
    expect(svg.getAttribute("viewBox")).toBe(box);
    expect([...svg.querySelectorAll("path")].map((p) => p.getAttribute("d"))).toEqual(paths);
    // The name stands next to it and says the same.
    expect(svg.getAttribute("aria-hidden")).toBe("true");
  });

  it("is the icon of the site", () => {
    expect(drawing("app/icon.svg")).toEqual(drawing("brand/icon.svg"));
  });

  it("has every version in every colour", () => {
    for (const version of ["mark", "mark-small", "lockup", "lockup-stacked"])
      for (const colour of ["ink", "white", "yellow"]) {
        const file = `brand/${colour}/${version}.svg`;
        expect(existsSync(file), file).toBe(true);
        expect(drawing(file)).toEqual(drawing(`brand/${version}.svg`));
        expect(readFileSync(file, "utf8")).not.toContain("currentColor");
      }
  });
});
