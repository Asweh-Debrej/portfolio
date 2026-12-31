"use client";

import type { MouseEvent } from "react";
import {
  AREAS,
  type AreaKey,
  CORE,
  inWords,
  isForAll,
  stage,
  SUPPORTING,
  TIER_NAMES,
} from "@/lib/instruments/staging";
import { useLevels } from "@/lib/store/levels";

const STEPS = [1, 2, 3, 4, 5] as const;
type Area = (typeof AREAS)[number];

const setLevel = (key: AreaKey, level: number) => useLevels.set({ [key]: level });

/** Five places for a coin. A press fills up to there, a press on the last coin takes it out. */
function Row({ area, level, wanted }: { area: Area; level: number; wanted: number }) {
  const press = (e: MouseEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const n = Math.min(5, Math.max(1, Math.ceil(((e.clientX - box.left) / box.width) * 5)));
    setLevel(area.key, n === level ? n - 1 : n);
  };
  return (
    <div className="mb-row">
      <span title={area.name}>{area.plain}</span>
      <div onClick={press}>
        {STEPS.map((n) => (
          <i
            key={n}
            data-coin={n <= level || undefined}
            data-wanted={(n > level && n <= wanted) || undefined}
          />
        ))}
        <input
          type="range"
          min={0}
          max={5}
          value={level}
          onChange={(e) => setLevel(area.key, +e.target.value)}
          aria-label={area.plain === area.name ? area.name : `${area.plain} (${area.name})`}
          aria-valuetext={`Level ${level}${wanted > level ? `, needs ${wanted}` : ""}`}
        />
      </div>
    </div>
  );
}

/** Thirteen areas go in and one level comes out, by the rule of the toolkit itself. */
export function MaturityBoard() {
  const levels = useLevels();
  const { tier, missing } = stage(levels);
  const wanted: Partial<Record<AreaKey, number>> = {};
  for (const m of missing)
    if (isForAll(m)) for (const a of m.low) wanted[a] = Math.max(wanted[a] ?? 0, m.level);
  const changed = AREAS.some((a) => levels[a.key] !== useLevels.first[a.key]);
  return (
    <div>
      <p className="mb-result" aria-live="polite">
        <b>
          Level {tier}, {TIER_NAMES[tier]}.
        </b>{" "}
        {tier < 5
          ? `Level ${tier + 1} needs ${missing.map(inWords).join(", ")}.`
          : "There is nothing above it."}{" "}
        {changed && (
          <button type="button" className="as-link" onClick={useLevels.reset}>
            Start over
          </button>
        )}
      </p>
      <div className="mb-areas">
        {[
          { title: "Core areas", areas: CORE },
          { title: "Supporting areas", areas: SUPPORTING },
        ].map((g) => (
          <div key={g.title} role="group" aria-label={g.title}>
            <h3>{g.title}</h3>
            {g.areas.map((a) => (
              <Row key={a.key} area={a} level={levels[a.key]} wanted={wanted[a.key] ?? 0} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
