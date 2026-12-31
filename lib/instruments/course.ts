/**
 * What the TanoshiGo course consists of, counted in its own files on 30 December 2026:
 * the lessons of every chapter, track by track.
 */
export const TRACKS = [
  { name: "Kana and reading", chapters: [2, 3, 3, 4, 5, 3, 3] },
  { name: "Grammar", chapters: [1, 2, 3, 2] },
  { name: "Kanji", chapters: [3, 1, 2, 2, 2, 3, 2] },
  { name: "Vocabulary", chapters: [3, 2, 2, 2, 4] },
];
export const lessonsIn = (chapters: number[]) => chapters.reduce((sum, n) => sum + n, 0);

/**
 * How many questions for beginners were left after each check of the generated bank, in
 * October 2026. The first number is all of them, the second is without the two kinds that
 * were put together from templates, the last is what a beginner can read.
 */
export const LEFT = [8516, 5641, 1495] as const;
/** One square in the picture stands for this many. */
export const PER_SQUARE = 100;
export const squaresOf = (questions: number) => Math.round(questions / PER_SQUARE);
