/** A small mind map on a flat stage. Places are shares of the stage's width and height. */

export interface Node {
  name: string;
  color: string;
  x: number;
  y: number;
}
export interface Mind {
  nodes: Node[];
  /** Pairs of places in `nodes`, the lower one first. */
  links: [number, number][];
}

/**
 * More than the colour of the work, because the app has it so: every orb takes one of
 * five colours, and a map is saved with them. Three are enough here: the subject, what
 * belongs to it, and what is still loose. Yellow is the one that is held.
 */
const SUBJECT = "#ffffff";
const JOINED = "#2457ff";
const LOOSE = "#00a565";

export const FIRST_MIND: Mind = {
  nodes: [
    { name: "Open day", color: SUBJECT, x: 0.44, y: 0.52 },
    { name: "Visitors", color: JOINED, x: 0.08, y: 0.18 },
    { name: "Headsets", color: JOINED, x: 0.79, y: 0.08 },
    { name: "Demo", color: LOOSE, x: 0.95, y: 0.8 },
    { name: "Snacks", color: LOOSE, x: 0.17, y: 0.96 },
  ],
  links: [
    [0, 1],
    [0, 2],
  ],
};

export const linked = ({ links }: Mind, a: number, b: number) =>
  links.some(([p, q]) => p === Math.min(a, b) && q === Math.max(a, b));

export const link = (mind: Mind, a: number, b: number): Mind =>
  a === b || linked(mind, a, b)
    ? mind
    : { ...mind, links: [...mind.links, [Math.min(a, b), Math.max(a, b)]] };

export const place = (mind: Mind, i: number, x: number, y: number): Mind => ({
  ...mind,
  nodes: mind.nodes.map((n, k) => (k === i ? { ...n, x, y } : n)),
});
