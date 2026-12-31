"use client";

import { useState } from "react";
import type { ToyProps } from "./kit";

const WORDS = [
  ["あなた", "you", "anata", "var(--paper)"],
  ["たべる", "to eat", "taberu", "var(--mint)"],
  ["でんしゃ", "train", "densha", "var(--paper)"],
  ["ともだち", "friend", "tomodachi", "var(--mint)"],
] as const;

/** Where each card of the pile lies, front first: shift in strokes, then tilt. */
const PILE = [
  { x: 0, y: 0, tilt: -3 },
  { x: 0.27, y: 0.15, tilt: 4 },
  { x: 0.5, y: 0.38, tilt: 10 },
];

/** A pile of flash cards. The first press turns the card, the next one puts it away. */
export function Cards(_: ToyProps) {
  const [top, setTop] = useState(0);
  const [turned, setTurned] = useState(false);

  const press = () => {
    if (turned) setTop((t) => t + 1);
    setTurned(!turned);
  };
  const word = WORDS[top % WORDS.length];

  return (
    <button
      type="button"
      className="toy cards"
      data-play="2"
      onClick={press}
      aria-label={turned ? `${word[0]}: ${word[1]}. Next card` : `${word[0]}. Turn the card`}
    >
      {[-1, 0, 1, 2]
        .filter((k) => top + k >= 0)
        .map((k) => {
          const [jp, en, romaji, color] = WORDS[(top + k) % WORDS.length];
          const pose = PILE[Math.max(0, k)];
          const gone = k < 0;
          const over = gone || (k === 0 && turned);
          return (
            <span
              key={top + k}
              className="card"
              data-gone={gone || undefined}
              data-turned={over || undefined}
              style={{
                zIndex: 3 - k,
                background: color,
                transform: gone
                  ? "translate(118%, -46%) rotate(24deg) rotateY(180deg)"
                  : `translate(calc(${pose.x} * var(--t)), calc(${pose.y} * var(--t))) rotate(${pose.tilt}deg) rotateY(${over ? 180 : 0}deg)`,
              }}
            >
              <span className="card-front" lang="ja" data-long={jp.length > 3 || undefined}>
                {k < 2 && jp}
              </span>
              <span className="card-back">
                {en}
                <small>{romaji}</small>
              </span>
            </span>
          );
        })}
    </button>
  );
}
