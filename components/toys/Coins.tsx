"use client";

import { type CSSProperties, useRef, useState } from "react";
import { CORE, stage } from "@/lib/instruments/staging";
import { useLevels } from "@/lib/store/levels";
import { armLink } from "./armLink";
import { Drawing, type ToyProps } from "./kit";

const PITCH = 0.58;
const HOLE = 0.215;
const MAX = 5;
const W = CORE.length * PITCH + 0.24;
const H = MAX * PITCH + 0.22;
/** A hair into the road it stands on, so no line of the desk shows between them. */
const FOOT = H + 0.05;
const cx = (i: number) => 0.41 + i * PITCH;
const cy = (k: number) => 0.41 + (MAX - 1 - k) * PITCH;
const WEAKEST = 2;

/**
 * Six practice areas as columns, one coin per capability level. The level of the
 * whole organisation follows the staging rule of the real toolkit.
 */
export function Coins({ say }: ToyProps) {
  const levels = useLevels();
  const [fall, setFall] = useState<string>();
  const columns = useRef<(HTMLButtonElement | null)[]>([]);

  const add = (i: number) => {
    const key = CORE[i].key;
    const now = useLevels.get();
    const level = now[key] >= MAX ? 1 : now[key] + 1;
    const next = { ...now, [key]: level };
    useLevels.set(next);
    setFall(level === 1 ? undefined : `${i}-${level - 1}`);
    const { tier, missing } = stage(next);
    const held =
      missing.length === 1 &&
      missing[0].low.length === 1 &&
      CORE.find((a) => a.key === missing[0].low[0]);
    say(held ? `Level ${tier}. ${held.plain} holds it back` : `Level ${tier} of 5`);
  };
  const press = (i: number) => {
    const column = columns.current[i];
    if (armLink.carry && column) armLink.carry(column, () => add(i));
    else add(i);
  };

  /** A level counts once every area has reached it. */
  const full = Math.min(...CORE.map((a) => levels[a.key]));
  const coins = CORE.flatMap(({ key }, i) =>
    Array.from({ length: levels[key] }, (_, k) => ({ id: `${i}-${k}`, i, k })),
  );

  return (
    <div className="toy coins" role="group" aria-label="Capability of six practice areas">
      <Drawing w={W} h={H}>
        <mask id="coin-holes">
          <path
            d={`M0 ${FOOT}V.32A.32 .32 0 0 1 .32 0H${W - 0.32}A.32 .32 0 0 1 ${W} .32V${FOOT}Z`}
            fill="#fff"
          />
          {CORE.map((a, i) =>
            Array.from({ length: MAX }, (_, k) => (
              <circle key={a.key + k} cx={cx(i)} cy={cy(k)} r={HOLE} />
            )),
          )}
        </mask>
        {coins.map(({ id, i, k }) => (
          <circle
            key={id}
            cx={cx(i)}
            cy={cy(k)}
            r={HOLE + 0.03}
            fill={k < full ? "var(--green)" : "var(--paper)"}
            className={id === fall ? "coin-fall" : undefined}
            style={{ "--h": `${-(cy(k) + 0.5)}px` } as CSSProperties}
          />
        ))}
        <rect width={W} height={FOOT} fill="var(--ink)" mask="url(#coin-holes)" />
      </Drawing>
      <div className="coin-slots">
        {CORE.map((a, i) => (
          <button
            key={a.key}
            ref={(el) => {
              columns.current[i] = el;
            }}
            type="button"
            data-play={i === WEAKEST || undefined}
            onClick={() => press(i)}
            aria-label={`${a.name}, level ${levels[a.key]}. Increase level.`}
          />
        ))}
      </div>
    </div>
  );
}
