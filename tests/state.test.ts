import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOOT_SCRIPT } from "@/lib/boot";
import {
  FIELD,
  migrateSettings,
  PAINTS,
  systemPaint,
  useSettingsStore,
} from "@/lib/store/settingsStore";
import { remember, useInstrumentStore } from "@/lib/store/instrumentStore";

const KEY = "aan:settings";
const root = document.documentElement;
const boot = () => new Function(BOOT_SCRIPT)();
const system = (dark: boolean) =>
  vi
    .spyOn(window, "matchMedia")
    .mockImplementation(
      (query) => ({ matches: dark && query.includes("dark"), media: query }) as MediaQueryList,
    );

beforeEach(() => {
  delete root.dataset.paint;
  document.head.replaceChildren();
  localStorage.clear();
  system(false);
});

const icons = () =>
  [...document.querySelectorAll('link[rel="icon"]')].map((l) => l.getAttribute("href"));

describe("the icon of the tab", () => {
  it("is there once, in the colour of the desk, and follows it", () => {
    system(true);
    boot();
    expect(icons()).toEqual(["/icon-night.svg"]);
    for (const paint of PAINTS) {
      useSettingsStore.getState().setPaint(paint);
      expect(icons()).toEqual([`/icon-${paint}.svg`]);
    }
  });
});

describe("paint before the first paint", () => {
  it("follows the system until the visitor chooses", () => {
    boot();
    expect(root.dataset.paint).toBe("yellow");
    system(true);
    boot();
    expect(root.dataset.paint).toBe("night");
  });

  const kept: [version: number, state: object][] = [
    ...PAINTS.map((paint): [number, object] => [3, { paint }]),
    [3, { paint: null }],
    [3, { paint: "plaid" }],
    [2, { theme: "light" }],
    [2, { theme: "dark" }],
    [2, { theme: null }],
    [1, { theme: "light" }],
    [1, { theme: "dark" }],
  ];
  it.each(kept)("reads version %i %j like the store does", (version, state) => {
    for (const dark of [false, true]) {
      system(dark);
      localStorage.setItem(KEY, JSON.stringify({ state, version }));
      boot();
      expect(root.dataset.paint).toBe(migrateSettings(state, version).paint ?? systemPaint());
    }
  });

  it("survives damaged storage", () => {
    localStorage.setItem(KEY, "{");
    expect(boot).not.toThrow();
    expect(root.dataset.paint).toBe("yellow");
  });
});

describe("stores", () => {
  it("keep a chosen paint, and give the browser's own bars its colour", () => {
    const meta = document.head.appendChild(document.createElement("meta"));
    meta.name = "theme-color";
    useSettingsStore.getState().setPaint("mint");
    expect(root.dataset.paint).toBe("mint");
    expect(meta.content).toBe(FIELD.mint);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({
      state: { paint: "mint" },
      version: 3,
    });
  });

  it("give every mechanism a place that starts with its own beginning", () => {
    const crane = remember("crane", { load: 0, lifted: false });
    const shelf = remember<string[]>("shelf", ["a"]);
    expect([crane.get(), shelf.get()]).toEqual([{ load: 0, lifted: false }, ["a"]]);
    crane.set({ load: 3 });
    shelf.set(["b", "c"]);
    expect(crane.get()).toEqual({ load: 3, lifted: false });
    expect(JSON.parse(localStorage.getItem("aan:instruments")!).state).toEqual({
      crane: { load: 3, lifted: false },
      shelf: ["b", "c"],
    });
    crane.reset();
    expect(crane.get()).toBe(crane.first);
  });

  it("start the mechanisms again when what was saved no longer fits", async () => {
    useInstrumentStore.setState({}, true);
    localStorage.setItem(
      "aan:instruments",
      JSON.stringify({ state: { levels: { TS: 9 }, weighing: 4 }, version: 2 }),
    );
    await useInstrumentStore.persist.rehydrate();
    expect(useInstrumentStore.getState()).toEqual({});
  });
});
