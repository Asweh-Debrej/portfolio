"use client";

import { type CSSProperties, useState } from "react";
import { LINE } from "@/lib/instruments/weighing";

/** What a scale sends down its cable, and what it says once somebody knows how to read it. */
export function Bytes() {
  const [read, setRead] = useState(false);
  return (
    <div className="bytes" data-read={read || undefined}>
      <ol aria-label="Thirteen bytes from a scale">
        {LINE.map(([byte, means], i) => (
          <li
            key={i}
            style={{ "--i": i } as CSSProperties}
            data-sign={means.length === 1 || undefined}
          >
            <span>{byte}</span>
            <b aria-hidden={!read}>{means}</b>
          </li>
        ))}
      </ol>
      <div>
        <button type="button" className="button" onClick={() => setRead(!read)}>
          {read ? "Show the bytes again" : "Read them as text"}
        </button>
        <div className="stacked" aria-live="polite">
          <p data-on={!read || undefined}>
            One line of what a scale sends. This is all the program gets.
          </p>
          <p data-on={read || undefined}>
            12,340 kilograms. G is for gross weight, and M says that the truck is still moving.
          </p>
        </div>
      </div>
    </div>
  );
}
