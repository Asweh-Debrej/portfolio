import type { CSSProperties } from "react";
import { BEST, MODELS, type Segment } from "@/lib/instruments/housing";

const CLASSES: [Segment, string][] = [
  ["medium", "Rp 37 million to 1.6 billion"],
  ["high", "Rp 1.6 to 10 billion"],
];
const MAX = Math.max(...MODELS.map((m) => m.error.medium));

/** Seven models, once per price class, all on one scale. */
export function ModelErrors() {
  return (
    <figure className="errors">
      <table>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Model</span>
            </th>
            {CLASSES.map(([key, words]) => (
              <th key={key} scope="col">
                {words}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MODELS.map((m) => (
            <tr key={m.name} data-best={m === BEST || undefined}>
              <th scope="row">{m.name}</th>
              {CLASSES.map(([key]) => (
                <td key={key} style={{ "--w": m.error[key] / MAX } as CSSProperties}>
                  {m.error[key].toFixed(1)}%
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        Mean absolute percentage error (MAPE) on the 20 percent of listings that were kept out of
        training.
      </figcaption>
    </figure>
  );
}
