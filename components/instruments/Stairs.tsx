import type { CSSProperties } from "react";
import { type Tier, TIER_NAMES } from "@/lib/instruments/staging";

const STEPS = [1, 2, 3, 4, 5] as const;

/** The five levels as a staircase, with a ball on the one that has been reached. */
export function Stairs({ tier }: { tier: Tier }) {
  return (
    <ol className="stairs" aria-hidden="true" style={{ "--tier": tier } as CSSProperties}>
      {STEPS.map((n) => (
        <li key={n} style={{ "--n": n } as CSSProperties} data-on={n === tier || undefined}>
          <b>{n}</b> {TIER_NAMES[n]}
        </li>
      ))}
      <i />
    </ol>
  );
}
