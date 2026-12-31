"use client";

import { type CSSProperties, useRef, useState } from "react";
import { blasts, GAME_STOPS, SPAN, WAITS } from "@/lib/instruments/pom";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useLevel = remember<number>("boon", GAME_STOPS);

/** Six seconds of one boon in real time. A higher level blasts more often. */
export function Blasts() {
  const level = useLevel();
  const [run, setRun] = useState(0);
  const road = useRef<HTMLDivElement>(null);
  useFirstSight(road, () => setRun(1));

  const moments = blasts(level);
  return (
    <figure className="instrument blasts">
      <div className="blasts-says" aria-live="polite">
        <h2>
          Level {level}: {moments.length} {moments.length === 1 ? "blast" : "blasts"} in six seconds
        </h2>
        <p>
          {WAITS[level - 1]} seconds between blasts.{" "}
          {level > GAME_STOPS
            ? "Only the mod goes this far."
            : level === GAME_STOPS && "This is where the game stops."}
        </p>
      </div>
      <fieldset>
        <legend className="sr-only">Level</legend>
        {WAITS.map((wait, i) => (
          <label key={wait} data-mod={i >= GAME_STOPS || undefined}>
            <input
              type="radio"
              name="pom-level"
              checked={level === i + 1}
              onChange={() => {
                useLevel.set(i + 1);
                setRun((n) => n + 1);
              }}
            />
            <span>{i + 1}</span>
          </label>
        ))}
        <b aria-hidden="true">The game</b>
        <b aria-hidden="true">With the mod</b>
      </fieldset>
      <div ref={road} className="blasts-road" aria-hidden="true">
        <div key={run} data-run={run > 0 || undefined}>
          {moments.map((at) => (
            <i key={at} style={{ "--at": at, "--of": SPAN } as CSSProperties} />
          ))}
          <em />
        </div>
      </div>
      <figcaption>
        Volcanic Strike at Heroic rarity, in real time. The numbers are the mod’s, and nothing in
        the drawing is from the game.
      </figcaption>
    </figure>
  );
}
