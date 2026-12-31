/**
 * A semester in the making: six courses, a class to choose for each, and one week to fit them in.
 *
 * The courses, classes and hours are those of the made-up semester in the screenshots.
 */

export interface Meeting {
  /** 0 is Monday. */
  day: number;
  from: number;
  to: number;
}

interface Course {
  name: string;
  /** Short enough for an hour of the week. */
  short: string;
  credits: number;
  color: string;
  classes: { code: string; meets: Meeting[] }[];
}

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const FIRST_HOUR = 7;
export const LAST_HOUR = 17;
export const MOST_CREDITS = 24;

const at = (day: number, from: number, to: number): Meeting => ({ day, from, to });

export const COURSES: Course[] = [
  {
    name: "Algorithms",
    short: "Algo",
    credits: 4,
    color: "#a5d8ff",
    classes: [
      { code: "01", meets: [at(1, 7, 9), at(3, 7, 9)] },
      { code: "02", meets: [at(0, 7, 9), at(2, 7, 9)] },
    ],
  },
  {
    name: "Databases",
    short: "Data",
    credits: 3,
    color: "#00a565",
    classes: [
      { code: "01", meets: [at(1, 9, 11), at(2, 13, 15), at(3, 11, 12)] },
      { code: "02", meets: [at(0, 9, 11), at(3, 15, 17), at(4, 11, 12)] },
    ],
  },
  {
    name: "Operating systems",
    short: "OS",
    credits: 3,
    color: "#ffd01f",
    classes: [
      { code: "01", meets: [at(1, 10, 12), at(3, 15, 16)] },
      { code: "02", meets: [at(0, 13, 15), at(3, 9, 10)] },
      { code: "03", meets: [at(2, 15, 17), at(4, 10, 11)] },
    ],
  },
  {
    name: "Statistics",
    short: "Stats",
    credits: 3,
    color: "#ff9cc8",
    classes: [
      { code: "01", meets: [at(1, 10, 12), at(4, 8, 9)] },
      { code: "03", meets: [at(0, 10, 12), at(4, 9, 10)] },
    ],
  },
  {
    name: "Numerical methods",
    short: "Num",
    credits: 3,
    color: "#ffffff",
    classes: [
      { code: "01", meets: [at(2, 10, 12), at(4, 7, 8)] },
      { code: "02", meets: [at(3, 10, 12), at(4, 13, 14)] },
    ],
  },
  {
    name: "Networks",
    short: "Net",
    credits: 3,
    color: "#ff8a1f",
    classes: [
      { code: "01", meets: [at(0, 15, 17), at(2, 9, 10)] },
      { code: "02", meets: [at(1, 13, 15), at(3, 13, 14), at(4, 13, 16)] },
    ],
  },
];

/** The class chosen for each course, as a place in its list. Three clashes to begin with. */
export type Picks = number[];
export const FIRST_PICKS: Picks = [0, 0, 0, 1, 1, 1];

export const CREDITS = COURSES.reduce((sum, c) => sum + c.credits, 0);

/** Every stretch of the week where two classes want the same hour, with the courses in it. */
export function clashes(picks: Picks): (Meeting & { courses: number[] })[] {
  const found: (Meeting & { courses: number[] })[] = [];
  for (let day = 0; day < DAYS.length; day++) {
    for (let hour = FIRST_HOUR; hour < LAST_HOUR; hour++) {
      const courses = COURSES.flatMap((c, i) =>
        c.classes[picks[i]].meets.some((m) => m.day === day && m.from <= hour && hour < m.to)
          ? [i]
          : [],
      );
      if (courses.length < 2) continue;
      const last = found.at(-1);
      if (last?.day === day && last.to === hour) {
        last.to = hour + 1;
        last.courses = [...new Set([...last.courses, ...courses])];
      } else found.push({ day, from: hour, to: hour + 1, courses });
    }
  }
  return found;
}

/** "Tuesday 7 to 9, Thursday 7 to 9" */
export const hoursOf = (meets: Meeting[]) =>
  meets.map((m) => `${DAYS[m.day]} ${m.from} to ${m.to}`).join(", ");
