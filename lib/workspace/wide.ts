/**
 * The wide layout has windows and a first screen that fits the viewport. Below it,
 * everything stands in one column and an open work is the whole page. The style
 * sheets ask the opposite question with the same numbers.
 */
export const WIDE = "(min-width: 1000px) and (min-height: 560px) and (min-aspect-ratio: 1/1)";
export const isWide = () => window.matchMedia(WIDE).matches;
