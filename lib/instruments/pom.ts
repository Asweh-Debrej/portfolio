/**
 * Volcanic Strike at Heroic rarity: the seconds until it can blast again, level by
 * level. The first four are the game's own. The rest are what the mod gives, a
 * quarter less each time, until 0.2.
 */
export const WAITS = [6, 4, 3, 2, 1.5, 1.13, 0.85, 0.64, 0.48, 0.36, 0.27, 0.2];
export const GAME_STOPS = 4;
/** How long the demonstration lasts, in seconds. */
export const SPAN = 6;

/** The moments of the blasts within the demonstration, at a level counted from 1. */
export const blasts = (level: number) =>
  Array.from(
    { length: Math.floor(SPAN / WAITS[level - 1] + 1e-9) },
    (_, i) => (i + 1) * WAITS[level - 1],
  );

export const RARITIES = ["Common", "Rare", "Epic", "Heroic"];

interface Boon {
  name: string;
  god: string;
  /** The last level that changes anything in the game, for each rarity. */
  stops: [number, number, number, number];
  /** Levels the mod adds: a quarter off 2 seconds until 0.2, or one Magick off 5 until 1. */
  more: number;
}

/** The five boons that run into a limit, as the mod's notes list them. */
export const BOONS: Boon[] = [
  { name: "Volcanic Strike", god: "Hephaestus", stops: [10, 8, 6, 4], more: 8 },
  { name: "Volcanic Flourish", god: "Hephaestus", stops: [12, 10, 8, 6], more: 8 },
  { name: "Smithy Rush", god: "Hephaestus", stops: [9, 8, 7, 6], more: 8 },
  { name: "Ionic Gain", god: "Zeus", stops: [9, 8, 7, 6], more: 8 },
  { name: "Born Gain", god: "Hera", stops: [15, 13, 11, 9], more: 4 },
];
/** The highest level in the comparison. Its bar is as long as there is room. */
export const HIGHEST = Math.max(...BOONS.map((b) => b.stops[0] + b.more));
