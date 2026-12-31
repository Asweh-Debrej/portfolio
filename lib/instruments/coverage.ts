/**
 * A made-up garden, and what a few things with a range cover of it. The rules are
 * the tool's: a thing does not cover the tile it stands on, and a plant that no
 * range reaches counts as missed.
 */

export const COLUMNS = 13;
export const ROWS = 9;

/** The two shapes the tool makes by itself. At these sizes both reach 24 tiles. */
export const SHAPES = {
  square: {
    name: "Square",
    reaches: (dx: number, dy: number) => Math.max(Math.abs(dx), Math.abs(dy)) <= 2,
  },
  diamond: {
    name: "Diamond",
    reaches: (dx: number, dy: number) => Math.abs(dx) + Math.abs(dy) <= 3,
  },
};
export type Shape = keyof typeof SHAPES;

export interface Piece {
  /** The tile it stands on, counted from the top left, row by row. */
  tile: number;
  shape: Shape;
}

const tile = (x: number, y: number) => y * COLUMNS + x;
const around = (x: number, y: number, by: [number, number][]) =>
  by.map(([dx, dy]) => tile(x + dx, y + dy));
const CORNERS: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];
/** Two beds of four, and a ring that only the diamond reaches from its middle. */
export const PLANTS = [
  ...around(2, 2, CORNERS),
  ...around(2, 6, CORNERS),
  ...around(8, 4, [
    [0, -3],
    [-1, -2],
    [1, -2],
    [-3, 0],
    [3, 0],
    [-1, 2],
    [1, 2],
    [0, 3],
  ]),
];

/** How many tiles lie between two of them, counted along the longer side. */
export const apart = (a: number, b: number) =>
  Math.max(
    Math.abs((a % COLUMNS) - (b % COLUMNS)),
    Math.abs(Math.floor(a / COLUMNS) - Math.floor(b / COLUMNS)),
  );

export const FIRST_PIECES: Piece[] = [
  { tile: tile(2, 2), shape: "square" },
  { tile: tile(8, 4), shape: "square" },
];

export function reach({ tile: at, shape }: Piece): number[] {
  const x = at % COLUMNS;
  const y = Math.floor(at / COLUMNS);
  const tiles: number[] = [];
  for (let ty = 0; ty < ROWS; ty++)
    for (let tx = 0; tx < COLUMNS; tx++) {
      if ((tx !== x || ty !== y) && SHAPES[shape].reaches(tx - x, ty - y)) tiles.push(tile(tx, ty));
    }
  return tiles;
}

/** For every tile, how many things reach it. */
export function coverage(pieces: Piece[]): number[] {
  const cover = new Array<number>(COLUMNS * ROWS).fill(0);
  for (const p of pieces) for (const t of reach(p)) cover[t]++;
  return cover;
}

/** Puts a thing on a tile, or takes away the one that stands there. Plants keep their place. */
export function press(pieces: Piece[], at: number, shape: Shape): Piece[] {
  if (PLANTS.includes(at)) return pieces;
  return pieces.some((p) => p.tile === at)
    ? pieces.filter((p) => p.tile !== at)
    : [...pieces, { tile: at, shape }];
}
