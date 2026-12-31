/**
 * Every level that was given in the study behind the thesis, from its appendix.
 *
 * Seven assessors, one invented agency, six indicators of SPBE. Each assessor
 * got some of the indicators. They chose a level from the descriptions in
 * the regulation, then filled in a checklist from which the level was
 * calculated, or the other way round. A checklist counts once it is complete.
 */

export interface Rating {
  /** Number of the indicator in the regulation. */
  no: number;
  name: string;
  chosen: number[];
  counted: number[];
}

export const RATINGS: Rating[] = [
  {
    no: 4,
    name: "Software policy",
    chosen: [5, 2, 3, 2],
    counted: [1, 1, 0, 0],
  },
  { no: 15, name: "Building software", chosen: [4, 2], counted: [0, 0] },
  { no: 23, name: "Managing data", chosen: [2, 4, 1, 1, 2], counted: [1, 1, 1] },
  { no: 27, name: "Managing change", chosen: [4, 1, 1], counted: [0] },
  { no: 28, name: "Managing services", chosen: [3, 1], counted: [] },
  { no: 30, name: "Auditing software", chosen: [5, 1], counted: [] },
];

/** Levels between the lowest and the highest of a group. */
export const spread = (levels: number[]) => Math.max(...levels) - Math.min(...levels);

/** "5, 2, 3 and 2", which stays on one line */
export const list = (levels: number[]) => {
  const words = levels.map(String);
  return words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(",\u00a0")}\u00a0and\u00a0${words.at(-1)}`;
};
