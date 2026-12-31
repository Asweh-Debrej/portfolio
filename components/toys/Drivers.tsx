"use client";

import { type CSSProperties, useState } from "react";
import { DRIVERS } from "@/lib/instruments/housing";
import type { ToyProps } from "./kit";

const CLASSES = [
  { words: "Up to Rp 1.6 billion", drivers: DRIVERS.medium },
  { words: "Above Rp 1.6 billion", drivers: DRIVERS.high },
];

/** What the price model leans on. In dearer homes the building gives way to the place. */
export function Drivers({ say }: ToyProps) {
  const [k, setK] = useState(0);
  const press = () => {
    const next = 1 - k;
    setK(next);
    say(CLASSES[next].words);
  };
  return (
    <button
      type="button"
      className="toy drivers"
      data-play
      onClick={press}
      aria-label={`Show homes ${CLASSES[1 - k].words.replace(/^\w/, (c) => c.toLowerCase())}`}
    >
      {CLASSES[k].drivers.map((d, i) => (
        <span
          key={i}
          className="driver"
          data-kind={d.kind}
          style={{ "--w": d.weight, "--i": i } as CSSProperties}
        >
          <i />
          <b key={d.name}>{d.name}</b>
        </span>
      ))}
    </button>
  );
}
