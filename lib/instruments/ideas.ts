/**
 * What students at ITB thought of seven ideas, from the survey in the bachelor's thesis.
 *
 * The averages are printed there. The answers were read off its bar chart, and for six of
 * the seven they give the printed average exactly. The calendar was added last: the chart
 * has nine answers, and its average was taken from the day it was added.
 */

/** Really needed, interested, neutral, less interested, not needed. */
export const WORTH = [1, 0.5, 0, -0.5, -1];

export interface Idea {
  name: string;
  score: number;
  answers: number[];
  built?: boolean;
}

export const IDEAS: Idea[] = [
  { name: "Alarm for attendance", score: 0.8, answers: [21, 2, 3, 1, 0] },
  { name: "Shared calendar of deadlines", score: 0.75, answers: [5, 4, 0, 0, 0], built: true },
  { name: "Timetable before registration", score: 0.67, answers: [27, 14, 4, 2, 1], built: true },
  { name: "New times for a cancelled class", score: 0.51, answers: [21, 16, 9, 1, 3] },
  { name: "Tips on study material", score: 0.5, answers: [24, 9, 12, 3, 2] },
  { name: "Reviews of courses", score: 0.42, answers: [16, 17, 12, 3, 2] },
  { name: "Peer review in group work", score: 0.17, answers: [3, 20, 20, 5, 2] },
];
