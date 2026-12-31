import type { CSSProperties } from "react";
import { DRIVERS, type Segment } from "@/lib/instruments/housing";

const HEADS: Record<Segment, string> = {
  medium: "Up to Rp 1.6 billion",
  high: "Above Rp 1.6 billion",
};
const MOST = Math.max(...Object.values(DRIVERS).flatMap((all) => all.map((d) => d.weight)));

/** What the best model used most in each price class, on one scale. */
export function Leanings() {
  return (
    <figure className="leanings">
      <p>
        <span data-kind="place">The address</span>
        <span data-kind="house">The house itself</span>
      </p>
      {(["medium", "high"] as const).map((s) => (
        <div key={s}>
          <h3>{HEADS[s]}</h3>
          <ol>
            {DRIVERS[s].map((d) => (
              <li
                key={d.name}
                data-kind={d.kind}
                style={{ "--w": d.weight / MOST } as CSSProperties}
              >
                {d.name}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption>
        The five attributes tuned XGBoost used most in each class, as the paper reports them.
      </figcaption>
    </figure>
  );
}
