"use client";

import { useState } from "react";
import { ATTACHMENTS } from "@/lib/instruments/report";
import { Mark, type ToyProps } from "./kit";

/** One monthly report. The auditor decides on every attachment, and one "no" sends it all back. */
export function Report({ say }: ToyProps) {
  const [rejected, setRejected] = useState<number[]>([]);
  const press = (i: number) => {
    const next = rejected.includes(i) ? rejected.filter((r) => r !== i) : [...rejected, i];
    setRejected(next);
    say(next.length ? "Sent back for revision" : "Report accepted");
  };
  return (
    <ul
      className="toy report"
      data-back={rejected.length > 0 || undefined}
      aria-label="Attachments of one report"
    >
      {ATTACHMENTS.map(({ name }, i) => {
        const no = rejected.includes(i);
        return (
          <li key={name}>
            <button
              type="button"
              aria-pressed={!no}
              onClick={() => press(i)}
              data-play={i === 3 || undefined}
            >
              {name}
              <Mark yes={!no} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
