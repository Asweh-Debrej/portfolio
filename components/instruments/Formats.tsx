"use client";

import type { CSSProperties } from "react";
import { inPieces, KINDS } from "@/lib/instruments/formats";
import { remember } from "@/lib/store/instrumentStore";

/** The kind of file it is asked about, as a place in the list. Video to begin with. */
const useKind = remember<number>("kind", 1);

/** A black block takes a kind of file and gives out what it can become: one white block, cut up. */
export function Formats() {
  const at = useKind();
  const { name, into, needs } = KINDS[at];
  const rows = inPieces(KINDS[at]);
  const size = Math.min(
    ...rows.map((row) => 1 / row.length / Math.max(...row.map((f) => f.length))),
  );
  return (
    <figure className="instrument formats">
      <div className="formats-box">
        <fieldset>
          <legend>Pick a kind of file</legend>
          {KINDS.map((k, i) => (
            <label key={k.name}>
              <input
                type="radio"
                name="formats-kind"
                checked={at === i}
                onChange={() => useKind.set(i)}
              />
              <span>{k.name}</span>
            </label>
          ))}
        </fieldset>
        <div
          key={at}
          className="formats-out"
          aria-hidden="true"
          style={{ "--rows": rows.length, "--size": size } as CSSProperties}
        >
          {rows.map((row, i) => (
            <p key={i} style={{ "--i": i } as CSSProperties}>
              {row.map((f) => (
                <span key={f} data-needs={needs?.into.includes(f) || undefined}>
                  {f}
                  {needs?.into.includes(f) && <small>needs {needs.program}</small>}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {name} can become {into.join(", ") || needs!.into.join(", ")}
        {needs && into.length > 0 && `, and ${needs.into.join(", ")}`}
        {needs && ` with ${needs.program} installed`}.
      </p>
      <figcaption>
        From the app’s own list of 119 presets. The ones that only change the size are left out.
      </figcaption>
    </figure>
  );
}
