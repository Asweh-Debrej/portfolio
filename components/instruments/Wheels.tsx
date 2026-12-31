"use client";

import { type CSSProperties, useRef } from "react";
import {
  encrypt,
  FIRST_LETTER,
  letterAt,
  LONGEST,
  onlyLetters,
  placeOf,
  turns,
} from "@/lib/instruments/vigenere";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

/** Two turns of the alphabet, with one letter more at each end, one below the other. */
const STRIP = Array.from({ length: 54 }, (_, i) => letterAt(i + 25)).join("\n");

const useLetter = remember("letter", FIRST_LETTER);
const { set } = useLetter;

/** A message on wheels. The letters of the key say how far each of them turns. */
export function Wheels() {
  const { message, key, locked } = useLetter();
  const wheels = useRef<HTMLDivElement>(null);
  useFirstSight(wheels, () => set({ locked: true }));
  const by = turns(message.length, key);

  return (
    <figure className="instrument wheels">
      <div className="wheels-fields">
        <label>
          Message
          <input
            type="text"
            value={message}
            maxLength={2 * LONGEST}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(e) => set({ message: onlyLetters(e.target.value).slice(0, LONGEST) })}
          />
        </label>
        <label>
          Key
          <input
            type="text"
            value={key}
            maxLength={2 * LONGEST}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(e) => set({ key: onlyLetters(e.target.value).slice(0, LONGEST) })}
          />
        </label>
        <button type="button" className="button" onClick={() => set({ locked: !locked })}>
          {locked ? "Decrypt" : "Encrypt"}
        </button>
      </div>
      <div ref={wheels} className="wheels-row" data-locked={locked || undefined} aria-hidden="true">
        {[...message.padEnd(LONGEST)].map((c, i) => (
          <div
            key={i}
            data-empty={c === " " || undefined}
            style={
              {
                "--i": i,
                "--to": c === " " ? 0 : placeOf(c) + (locked ? by[i] : 0),
              } as CSSProperties
            }
          >
            <span>{STRIP}</span>
            <b>
              <span>{STRIP}</span>
            </b>
          </div>
        ))}
        {[...message.padEnd(LONGEST)].map((c, i) => (
          <p key={i}>
            {c !== " " && key && (
              <>
                <strong>{key[i % key.length]}</strong> {by[i]}
              </>
            )}
          </p>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {locked ? `Encrypted: ${encrypt(message, key)}` : `Message: ${message}`}
      </p>
      <figcaption>
        The Vigenère cipher. Each letter of the key determines how far the corresponding letter of
        the message shifts.
      </figcaption>
    </figure>
  );
}
