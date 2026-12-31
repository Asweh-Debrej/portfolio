/** Widths of the letters of National Park at its heaviest, in sizes of the type. */
const WIDTHS: [letters: string, width: number][] = [
  ["il.I’ '", 0.3],
  ["frtj-", 0.42],
  ["szxvcJ", 0.52],
  ["mMwWQ", 0.85],
  ["ABCDEFGHKLNOPRSTUVXYZ", 0.66],
];
const widthOf = (letter: string) => WIDTHS.find(([l]) => l.includes(letter))?.[1] ?? 0.6;
const lineOf = (words: string) => [...words].reduce((sum, l) => sum + widthOf(l) - 0.03, 0);

/** From here on a title takes two lines, or it would be small on a phone. */
const LONGEST = 8.6;

/**
 * How many sizes of its own type a title is wide, so that a style can make it fill a
 * line: all of it (`line`), and with a line for every word (`word`). The style chooses
 * between the two, and a long one starts with the second.
 */
export function measure(title: string) {
  const words = title.split(" ");
  const line = lineOf(title);
  return {
    line,
    word: Math.max(...words.map(lineOf)),
    words: words.length,
    long: line > LONGEST,
  };
}
