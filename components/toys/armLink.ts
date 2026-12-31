/**
 * The arm serves the coin board: a press on a column sends the arm there with a
 * coin, and the coin falls when it arrives. The two toys are separate parts of
 * the page, so this is the one place where they know about each other.
 */
export const armLink: {
  /** Set by the arm while it is on screen. Calls `drop` once it is above `column`. */
  carry?: (column: HTMLElement, drop: () => void) => void;
} = {};
