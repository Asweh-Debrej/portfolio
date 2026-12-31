/**
 * Which works are open and where, as plain data. No React and no browser, so
 * every rule about windows can be tested on its own.
 *
 * Panes stay in the order they were opened, because moving a node in the page
 * loses its scroll position. `z` says which one is in front.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * `auto` the usual place on the right, `tile` one of a row of equal columns,
 * `fill` the whole desk, `free` where the visitor put it. Only `free` has a
 * rectangle; the style sheet places the others.
 */
export type Mode = "auto" | "tile" | "fill" | "free";

export interface PaneState {
  id: string;
  z: number;
  mode: Mode;
  rect?: Rect;
  folded?: boolean;
  /** Where the pane goes back to when it stops filling the desk. */
  back?: { mode: Mode; rect?: Rect };
}

export type Panes = readonly PaneState[];

export const MAX_TILES = 3;

const topZ = (panes: Panes) => panes.reduce((z, p) => Math.max(z, p.z), 0);
const change = (panes: Panes, id: string, patch: (p: PaneState) => PaneState): Panes =>
  panes.map((p) => (p.id === id ? patch(p) : p));

/** Open panes, back to front. */
export const visible = (panes: Panes): PaneState[] =>
  panes.filter((p) => !p.folded).sort((a, b) => a.z - b.z);

export const front = (panes: Panes): PaneState | undefined => visible(panes).at(-1);

const isTiled = (panes: Panes) => {
  const seen = visible(panes);
  return seen.length > 1 && seen.every((p) => p.mode === "tile");
};

/** Folds the rearmost tiles until the row fits. */
function fitTiles(panes: Panes, max = MAX_TILES): Panes {
  const extra = visible(panes)
    .filter((p) => p.mode === "tile")
    .slice(0, -max)
    .map((p) => p.id);
  return extra.length
    ? panes.map((p) => (extra.includes(p.id) ? { ...p, folded: true, mode: "auto" } : p))
    : panes;
}

/** Opens a work, or brings it to the front when it is open already. */
export function open(panes: Panes, id: string, max?: number): Panes {
  const z = topZ(panes) + 1;
  const mode: Mode = isTiled(panes) ? "tile" : "auto";
  const next = panes.some((p) => p.id === id)
    ? change(panes, id, (p) => ({
        ...p,
        z,
        folded: false,
        mode: p.folded && mode === "tile" ? "tile" : p.mode,
      }))
    : [...panes, { id, z, mode }];
  return fitTiles(next, max);
}

/** A pane alone in a row of tiles has nothing beside it, so it goes back to the usual place. */
function settle(panes: Panes): Panes {
  const seen = visible(panes);
  return seen.length === 1 && seen[0].mode === "tile"
    ? change(panes, seen[0].id, (p) => ({ ...p, mode: "auto" }))
    : panes;
}

export const close = (panes: Panes, id: string): Panes => settle(panes.filter((p) => p.id !== id));

export const fold = (panes: Panes, id: string): Panes =>
  settle(
    change(panes, id, (p) => ({ ...p, folded: true, mode: p.mode === "tile" ? "auto" : p.mode })),
  );

/** Everything down on the floor, nothing lost. */
export const foldAll = (panes: Panes): Panes =>
  panes.map((p) => ({ ...p, folded: true, mode: p.mode === "tile" ? "auto" : p.mode }));

export const place = (panes: Panes, id: string, rect: Rect): Panes =>
  change(panes, id, (p) => ({ ...p, mode: "free", rect, back: undefined }));

/** Fills the desk with one pane, or puts it back where it was. */
export const toggleFill = (panes: Panes, id: string): Panes =>
  change(panes, id, (p) =>
    p.mode === "fill"
      ? { ...p, mode: p.back?.mode ?? "auto", rect: p.back?.rect, back: undefined }
      : { ...p, mode: "fill", back: { mode: p.mode === "tile" ? "auto" : p.mode, rect: p.rect } },
  );

/** Puts the open panes side by side, or back in their usual place. */
export function toggleTiles(panes: Panes, max?: number): Panes {
  const tiled = isTiled(panes);
  const next = panes.map((p) =>
    p.folded
      ? p
      : {
          ...p,
          mode: tiled ? ("auto" as const) : ("tile" as const),
          rect: undefined,
          back: undefined,
        },
  );
  return tiled ? next : fitTiles(next, max);
}

export interface View {
  w: number;
  /** Down to the floor bar. */
  h: number;
}

export const MIN_SIZE = { w: 340, h: 260 };
/** How much of a pane's strip always stays within reach. */
const KEEP = 120;
const STRIP = 44;

/** Keeps a pane usable: never too small, and never with its strip out of reach. */
export function clamp({ x, y, w, h }: Rect, view: View): Rect {
  const width = Math.min(Math.max(w, MIN_SIZE.w), view.w);
  const height = Math.min(Math.max(h, MIN_SIZE.h), view.h);
  return {
    w: width,
    h: height,
    x: Math.min(Math.max(x, KEEP - width), view.w - KEEP),
    y: Math.min(Math.max(y, 0), Math.max(0, view.h - STRIP)),
  };
}

const MODES: readonly unknown[] = ["auto", "tile", "fill", "free"];
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isRect = (v: unknown): v is Rect => {
  const r = v as Rect | undefined;
  return !!r && [r.x, r.y, r.w, r.h].every(isNumber);
};

/** Reads panes back from the browser's history, dropping anything that is not one. */
export function restore(saved: unknown, exists: (id: string) => boolean): Panes | null {
  if (!Array.isArray(saved)) return null;
  const seen = new Set<string>();
  return saved.flatMap((entry): PaneState[] => {
    const p = entry as PaneState;
    if (!p || typeof p.id !== "string" || seen.has(p.id) || !exists(p.id) || !isNumber(p.z))
      return [];
    seen.add(p.id);
    const mode = MODES.includes(p.mode) && (p.mode !== "free" || isRect(p.rect)) ? p.mode : "auto";
    return [
      {
        id: p.id,
        z: p.z,
        mode,
        rect: mode === "free" ? p.rect : undefined,
        folded: p.folded === true,
        back: p.back,
      },
    ];
  });
}

/** Whether two workspaces show the same works in the same state. */
export const sameWorks = (a: Panes, b: Panes) =>
  a.length === b.length &&
  front(a)?.id === front(b)?.id &&
  a.every((p) => b.some((q) => q.id === p.id && !!q.folded === !!p.folded));
