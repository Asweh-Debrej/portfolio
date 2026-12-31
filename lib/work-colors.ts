import type { CSSProperties } from "react";

const INK_DARK = "#16130c";
const INK_LIGHT = "#ffffff";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The ink that reads best on a work's own colour. */
export const inkOn = (color: string) =>
  contrast(INK_LIGHT, color) >= contrast(INK_DARK, color) ? INK_LIGHT : INK_DARK;

/** A work whose window is black all through. */
export const isBlack = (color: string) => color === INK_DARK;

/**
 * How much of a work's colour goes into the paper of its window, in percent. A light
 * colour needs more of it before the paper looks like anything but white.
 */
export const tintOf = (color: string) => (luminance(color) > 0.45 ? 42 : 15);

/** Colour of the truck that stands for a work on the road. A black one would vanish there. */
export const truckColor = (color: string) => (color === INK_DARK ? INK_LIGHT : color);

/** Colour of a mark for a work on the page, where black has to turn light at night. */
export const markColor = (color: string) => (color === INK_DARK ? "var(--page-ink)" : color);

/** Colours the desk can be painted in itself. `globals.css` changes the one that equals the paint. */
const ON_DESK: Record<string, string> = {
  "#9fefd6": "var(--mint)",
  "#ff9cc8": "var(--pink)",
  "#a5d8ff": "var(--sky)",
  [INK_DARK]: "var(--ink)",
};

/**
 * Colour and ink of a truck that carries the name of a work. Where it stands decides:
 * on the desk, on a page, or on a field of a given colour.
 */
export function rigStyle(color: string, on: "desk" | "page" | (string & {})): CSSProperties {
  if (on === "desk")
    return vars(ON_DESK[color] ?? color, isBlack(color) ? "var(--on)" : inkOn(color));
  if (on === "page") return vars(markColor(color), isBlack(color) ? "var(--page)" : inkOn(color));
  const seen = color === on ? INK_LIGHT : color;
  return vars(seen, inkOn(seen));
}
const vars = (color: string, ink: string) => ({ "--c": color, "--ci": ink }) as CSSProperties;
