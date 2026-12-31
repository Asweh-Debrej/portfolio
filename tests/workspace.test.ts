import { describe, expect, it } from "vitest";
import { works } from "@/lib/works.generated";
import * as P from "@/lib/workspace/panes";
import { getPlace, idOf, pathOf } from "@/lib/workspace/places";

const opened = (...ids: string[]) => ids.reduce<P.Panes>((panes, id) => P.open(panes, id), []);
const modes = (panes: P.Panes) =>
  Object.fromEntries(panes.map((p) => [p.id, p.folded ? "folded" : p.mode]));
const order = (panes: P.Panes) => P.visible(panes).map((p) => p.id);

describe("opening and closing", () => {
  it("puts the newest in front without moving the others in the page", () => {
    const panes = opened("a", "b", "c");
    expect(order(P.open(panes, "a"))).toEqual(["b", "c", "a"]);
    expect(P.open(panes, "a").map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("brings a folded one back", () => {
    const folded = P.fold(opened("a", "b"), "b");
    expect(P.front(folded)?.id).toBe("a");
    expect(P.front(P.open(folded, "b"))?.id).toBe("b");
  });

  it("folds everything for the desk and loses nothing", () => {
    const home = P.foldAll(opened("a", "b"));
    expect(P.visible(home)).toEqual([]);
    expect(home).toHaveLength(2);
  });
});

describe("side by side", () => {
  const row = P.toggleTiles(opened("a", "b"));

  it("takes the next one into the row, and folds the oldest when it is full", () => {
    expect(modes(row)).toEqual({ a: "tile", b: "tile" });
    const three = P.open(row, "c");
    expect(modes(three)).toEqual({ a: "tile", b: "tile", c: "tile" });
    expect(modes(P.open(three, "d"))).toEqual({ a: "folded", b: "tile", c: "tile", d: "tile" });
    expect(modes(P.open(row, "c", 2))).toEqual({ a: "folded", b: "tile", c: "tile" });
  });

  it("never leaves one alone in a row", () => {
    expect(modes(P.close(row, "a"))).toEqual({ b: "auto" });
    expect(modes(P.fold(row, "a"))).toEqual({ a: "folded", b: "auto" });
  });

  it("goes back to the usual place", () => {
    expect(modes(P.toggleTiles(row))).toEqual({ a: "auto", b: "auto" });
  });
});

describe("places", () => {
  const rect = { x: 40, y: 50, w: 600, h: 500 };

  it("gives a window that filled the desk its old place back", () => {
    const placed = P.place(opened("a"), "a", rect);
    const filled = P.toggleFill(placed, "a");
    expect(filled[0].mode).toBe("fill");
    expect(P.toggleFill(filled, "a")[0]).toMatchObject({ mode: "free", rect });
  });

  it("keeps every window large enough to use and its strip within reach", () => {
    const view = { w: 1280, h: 660 };
    for (const x of [-9999, -300, 0, 700, 9999])
      for (const y of [-9999, 0, 400, 9999])
        for (const size of [0, 500, 9999]) {
          const r = P.clamp({ x, y, w: size, h: size }, view);
          expect(r.w).toBeGreaterThanOrEqual(P.MIN_SIZE.w);
          expect(r.h).toBeGreaterThanOrEqual(P.MIN_SIZE.h);
          expect(r.x + r.w).toBeGreaterThanOrEqual(100);
          expect(r.x).toBeLessThanOrEqual(view.w - 100);
          expect(r.y).toBeGreaterThanOrEqual(0);
          expect(r.y).toBeLessThanOrEqual(view.h - 40);
        }
  });
});

describe("what history gives back", () => {
  const exists = (id: string) => id.length === 1;

  it("survives the way there and back", () => {
    const panes = P.fold(P.place(opened("a", "b"), "a", { x: 1, y: 2, w: 400, h: 300 }), "b");
    expect(P.restore(JSON.parse(JSON.stringify(panes)), exists)).toMatchObject(panes);
  });

  it("drops what is damaged, unknown or there twice", () => {
    expect(P.restore("nonsense", exists)).toBeNull();
    const good = { id: "a", z: 1, mode: "auto" };
    const saved = [
      good,
      good,
      null,
      { id: "unknown", z: 2 },
      { id: "b", z: "3" },
      { id: "c", z: 4, mode: "free", rect: { x: 1 } },
    ];
    expect(P.restore(saved, exists)!.map((p) => [p.id, p.mode])).toEqual([
      ["a", "auto"],
      ["c", "auto"],
    ]);
  });

  it("knows two workspaces with the same works from two that differ", () => {
    const panes = opened("a", "b");
    expect(P.sameWorks(panes, P.place(panes, "a", { x: 0, y: 0, w: 400, h: 300 }))).toBe(true);
    expect(P.sameWorks(panes, P.open(panes, "a"))).toBe(false);
    expect(P.sameWorks(panes, P.fold(panes, "a"))).toBe(false);
  });
});

describe("addresses", () => {
  it("lead to one place each, and back", () => {
    for (const id of ["projects", "about", "resume", "contact", ...works.map((w) => w.slug)]) {
      expect(getPlace(id), id).toBeDefined();
      expect(idOf(pathOf(id))).toBe(id);
      expect(idOf(pathOf(id).slice(0, -1))).toBe(id);
    }
    expect(idOf("/")).toBeNull();
    expect(idOf("/nowhere/")).toBeUndefined();
    expect(pathOf(undefined)).toBe("/");
  });
});
