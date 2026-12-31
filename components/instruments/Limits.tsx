"use client";

import { type CSSProperties, useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import { BOONS, HIGHEST, RARITIES } from "@/lib/instruments/pom";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

/** Heroic to begin with, as in the drawing at the top of the page. */
const useRarity = remember<number>("rarity", RARITIES.length - 1);

/** Where the five boons end: black in the game, and white what the mod adds. */
export function Limits() {
  const rarity = useRarity();
  const rows = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState(false);
  useFirstSight(rows, () => setSeen(true));
  return (
    <div className="limits">
      <p>The last useful level, in the game (black) and with the mod (white).</p>
      <Choice
        label="Rarity of the boon"
        shown
        name="boon-rarity"
        options={RARITIES.map((text, key) => ({ key, text }))}
        on={rarity}
        onPick={useRarity.set}
      />
      <ul ref={rows} data-seen={seen || undefined}>
        {BOONS.map(({ name, god, stops, more }) => (
          <li
            key={name}
            style={
              {
                "--game": stops[rarity] / HIGHEST,
                "--mod": (stops[rarity] + more) / HIGHEST,
              } as CSSProperties
            }
          >
            <strong>
              {name} <small>{god}</small>
            </strong>
            <span className="sr-only">
              : the game stops at level {stops[rarity]}, the mod at level {stops[rarity] + more}
            </span>
            <div aria-hidden="true">
              <i>{stops[rarity] + more}</i>
              <b>{stops[rarity]}</b>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
