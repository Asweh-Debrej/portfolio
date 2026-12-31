/**
 * From marks on a checklist to the level of one area, by the rule of the SPBE
 * Maturity Toolkit. A mark counts 1, a half or 0, the marks of a cell are averaged,
 * and the average falls into one of four grades (ISO/IEC 33020).
 */

export type Mark = "met" | "partly" | "not";

const WORTH: Record<Mark, number> = { met: 1, partly: 0.5, not: 0 };

/** The three items on how test documents are kept, VV.PA2.2.1 to VV.PA2.2.3. */
export const ITEMS = [
  "Test plans follow a template, and changes to them are tracked",
  "Every test case is numbered, and the plan has been approved",
  "All test results are kept in one archive",
] as const;

/** How the made-up agency of the toolkit's own screenshots is marked. */
export const AS_FOUND: Mark[] = ["partly", "partly", "partly"];

export const percent = (marks: Mark[]) =>
  (marks.reduce((sum, m) => sum + WORTH[m], 0) / marks.length) * 100;

export type Grade = "N" | "P" | "L" | "F";
export const gradeOf = (p: number): Grade => (p <= 15 ? "N" : p <= 50 ? "P" : p <= 85 ? "L" : "F");

/**
 * Testing reaches level 2 once these documents are at least largely in order. What
 * else that level asks for, this agency already has; what level 3 asks for, it lacks.
 */
export const testingFrom = (marks: Mark[]) =>
  ["L", "F"].includes(gradeOf(percent(marks))) ? 2 : 1;
