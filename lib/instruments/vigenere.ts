/** The Vigenère cipher: every letter moves on by as many places as the key says. */

const A = 65;

export const onlyLetters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, "");
export const placeOf = (letter: string) => letter.charCodeAt(0) - A;
export const letterAt = (place: number) => String.fromCharCode(A + (place % 26));

/** Places each letter moves. The key starts again when it runs out, and an empty one moves nothing. */
export const turns = (length: number, key: string) =>
  Array.from({ length }, (_, i) => (key ? placeOf(key[i % key.length]) : 0));

export const encrypt = (message: string, key: string) => {
  const by = turns(message.length, key);
  return [...message].map((c, i) => letterAt(placeOf(c) + by[i])).join("");
};

export interface Letter {
  message: string;
  key: string;
  locked: boolean;
}
export const FIRST_LETTER: Letter = { message: "CRYPTOGRAPHY", key: "ASWEH", locked: false };
export const LONGEST = 12;
