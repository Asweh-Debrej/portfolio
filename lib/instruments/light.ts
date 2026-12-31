/**
 * The hall of Lakshana, as a light finds its way in it. The still fills a stage and
 * loses its edges there, so a place in the still is somewhere else on the stage.
 */
export interface Spot {
  /** Shares of the width and the height. */
  x: number;
  y: number;
}
interface Box {
  w: number;
  h: number;
}

/** Where the light rests. The still is cut around it, so it has the same place on every stage. */
export const STATUE: Spot = { x: 0.5, y: 0.42 };

/** What there is to find in the still, and where. */
export const THINGS: { name: string; at: Spot; lamp?: boolean }[] = [
  { name: "The statue", at: STATUE },
  { name: "The chandelier", at: { x: 0.497, y: 0.22 } },
  { name: "A lamp on the left wall", at: { x: 0.045, y: 0.27 }, lamp: true },
  { name: "A lamp on the right wall", at: { x: 0.93, y: 0.27 }, lamp: true },
  { name: "A lamp at the back", at: { x: 0.748, y: 0.445 }, lamp: true },
  { name: "The door of room 104", at: { x: 0.35, y: 0.5 } },
  { name: "The door of room 103", at: { x: 0.615, y: 0.5 } },
  { name: "The passage on the left", at: { x: 0.18, y: 0.49 } },
  { name: "The tiled floor", at: { x: 0.5, y: 0.8 } },
  { name: "The tiled floor", at: { x: 0.2, y: 0.8 } },
  { name: "The tiled floor", at: { x: 0.8, y: 0.8 } },
];

/** How large the still is on a stage that it fills, in the measure of the stage. */
const size = (stage: Box, still: Box): Box => {
  const scale = Math.max(stage.w / still.w, stage.h / still.h);
  return { w: (still.w * scale) / stage.w, h: (still.h * scale) / stage.h };
};
/** From a place in the still to one on the stage. */
export function onStage(at: Spot, stage: Box, still: Box): Spot {
  const { w, h } = size(stage, still);
  return { x: STATUE.x + (at.x - STATUE.x) * w, y: STATUE.y + (at.y - STATUE.y) * h };
}
/** And back. */
export function inStill(at: Spot, stage: Box, still: Box): Spot {
  const { w, h } = size(stage, still);
  return { x: STATUE.x + (at.x - STATUE.x) / w, y: STATUE.y + (at.y - STATUE.y) / h };
}

export const inside = ({ x, y }: Spot): Spot => ({
  x: Math.min(1, Math.max(0, x)),
  y: Math.min(1, Math.max(0, y)),
});
export const between = (a: Spot, b: Spot, k: number): Spot => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

/** What the light is nearest to, for those who do not see it. */
export function lit(at: Spot, stage: Box, still: Box): string {
  const here = inStill(at, stage, still);
  const far = ({ at: { x, y } }: (typeof THINGS)[number]) =>
    Math.hypot((x - here.x) * still.w, (y - here.y) * still.h);
  return THINGS.reduce((a, b) => (far(b) < far(a) ? b : a)).name;
}

/** The first lamp that can be seen on the stage. The light comes from there. */
export function firstLamp(stage: Box, still: Box): Spot {
  const places = THINGS.filter((t) => t.lamp).map((t) => onStage(t.at, stage, still));
  return places.find(({ x }) => x > 0 && x < 1) ?? STATUE;
}
