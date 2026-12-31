/**
 * The hash of the course project and a transcript to put through it.
 *
 * It is the one in `src/lib/cipher/sha3.js` of that repository, mistakes included. It has
 * the steps of Keccak, on which SHA-3 is built, and goes wrong twice:
 *
 * 1. A block of 1,088 bits is taken for 1,088 characters. The state has 25 places of
 *    eight characters, so what comes after the first 200 of a block is never looked at.
 * 2. JavaScript shifts by at most 31 bits, and a shift by 32 leaves a number as it is.
 *    So the last four of every eight characters land on top of the first four.
 */

/** Characters in a block. */
export const BLOCK = 1088;
/** Characters of a block that reach the state. */
export const READ = 200;

const PLACES = READ / 8;
const DIGEST = 32;

const ROUND_CONSTANTS = [
  0x00000001, 0x00008082, 0x0000808a, 0x80008000, 0x0000808b, 0x80000001, 0x80008081, 0x00008009,
  0x0000008a, 0x00000088, 0x80008009, 0x8000000a, 0x8000808b, 0x0000008b, 0x00008089, 0x00008003,
  0x00008002, 0x00000080, 0x0000800a, 0x8000000a, 0x80008081, 0x00008080, 0x80000001, 0x80008008,
];
const TURNS = [
  0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14,
];

const turn = (n: number, by: number) => (n << by) | (n >>> (32 - by));

/** Twenty-four rounds over the 25 places. */
function stir(state: number[]) {
  for (const constant of ROUND_CONSTANTS) {
    const column = [0, 1, 2, 3, 4].map(
      (x) => state[x] ^ state[x + 5] ^ state[x + 10] ^ state[x + 15] ^ state[x + 20],
    );
    const moved: number[] = [];
    for (let i = 0; i < PLACES; i++) {
      const x = i % 5;
      const y = (i - x) / 5;
      const mixed = state[i] ^ column[(x + 4) % 5] ^ turn(column[(x + 1) % 5], 1);
      moved[y + 5 * ((2 * x + 3 * y) % 5)] = turn(mixed, TURNS[i]);
    }
    for (let i = 0; i < PLACES; i++) {
      const row = i - (i % 5);
      state[i] = moved[i] ^ (~moved[row + ((i + 1) % 5)] & moved[row + ((i + 2) % 5)]);
    }
    state[0] ^= constant;
  }
}

/** Fills the last block up: a one, noughts, and a mark at the very end. */
function fill(text: string): number[] {
  const codes = Array.from(text, (c) => c.charCodeAt(0));
  const missing = BLOCK - (codes.length % BLOCK);
  const rest = new Array<number>(missing).fill(0);
  rest[0] |= 0x01;
  rest[missing - 1] |= 0x80;
  return codes.concat(rest);
}

export function hash(text: string): string {
  const codes = fill(text);
  const state = new Array<number>(PLACES).fill(0);
  for (let block = 0; block < codes.length; block += BLOCK) {
    for (let place = 0; place < PLACES; place++) {
      let eight = 0;
      for (let k = 0; k < 8; k++) eight |= codes[block + 8 * place + k] << (8 * k);
      state[place] ^= eight;
    }
    stir(state);
  }
  return Array.from({ length: DIGEST }, (_, i) =>
    ((state[i >> 3] >> (8 * (i % 8))) & 0xff).toString(16).padStart(2, "0"),
  ).join("");
}

/** The grades the form of the project offers, in its order. */
export const GRADES = ["A", "AB", "B", "BC", "C", "D"];

/** The student in the screens of this work, with five more courses. All of it is made up. */
export const STUDENT = { nim: "99000001", name: "Contoh Mahasiswa" };
export const COURSES = [
  { code: "CT101", name: "Pengantar Kriptografi", grade: "A", credit: "3" },
  { code: "CT102", name: "Matematika Diskret", grade: "AB", credit: "3" },
  { code: "CT103", name: "Struktur Data", grade: "A", credit: "4" },
  { code: "CT104", name: "Basis Data", grade: "B", credit: "3" },
  { code: "CT105", name: "Jaringan Komputer", grade: "AB", credit: "3" },
  { code: "CT106", name: "Sistem Operasi", grade: "B", credit: "3" },
  { code: "CT107", name: "Statistika", grade: "A", credit: "3" },
  { code: "CT108", name: "Pemrograman Web", grade: "A", credit: "3" },
  { code: "CT109", name: "Kecerdasan Buatan", grade: "BC", credit: "3" },
  { code: "CT110", name: "Etika Profesi", grade: "A", credit: "2" },
];
export const SIGNED_GRADES: readonly string[] = COURSES.map((c) => c.grade);

/** The transcript as one line of text, put together as the project does it before it hashes. */
export const written = (grades: readonly string[]) =>
  JSON.stringify({ ...STUDENT, courses: grades.map((grade, i) => ({ ...COURSES[i], grade })) });

/** Where in that line each grade begins. */
export function places(text: string): number[] {
  const label = '"grade":"';
  return text
    .split(label)
    .slice(0, -1)
    .reduce<number[]>((at, part) => [...at, (at.at(-1) ?? 0) + part.length + label.length], []);
}

export const nextGrade = (grade: string) => GRADES[(GRADES.indexOf(grade) + 1) % GRADES.length];

const SIGNED_HASH = hash(written(SIGNED_GRADES));
/** What the last step of the project says: “Match” or “No match”. */
export const matches = (grades: readonly string[]) => hash(written(grades)) === SIGNED_HASH;
