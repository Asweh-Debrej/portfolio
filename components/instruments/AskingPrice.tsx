"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { inOut, tween } from "@/components/toys/kit";
import { BEST, BOUNDS, rupiah, segmentOf, typicalMiss } from "@/lib/instruments/housing";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const MIN = 50_000_000;
const MAX = BOUNDS.high[1];
/** The road goes on past the dearest home, so that its span still fits on it. */
const END = 11_500_000_000;
const STEP = 50_000_000;
const TICKS = [2, 4, 6, 8, 10];

const share = (price: number) => price / END;

/** Asking price of a home, in rupiah. */
const usePrice = remember("price", 4_200_000_000);

/** A road of prices, and on it how far the best model was off for a home of that price. */
export function AskingPrice() {
  const kept = usePrice();
  const road = useRef<HTMLDivElement>(null);
  const cancel = useRef(() => {});
  const [rolling, setRolling] = useState<number>();
  const price = rolling ?? kept;
  const miss = typicalMiss(price);
  const segment = segmentOf(price);

  useFirstSight(road, () => {
    if (kept !== usePrice.first) return;
    const from = 400_000_000;
    cancel.current = tween(
      1500,
      (k) => setRolling(Math.round((from + (kept - from) * k) / STEP) * STEP),
      () => setRolling(undefined),
      inOut,
    );
  });
  useEffect(() => () => cancel.current(), []);

  return (
    <figure className="instrument ask">
      <dl>
        <div>
          <dt>Asking price</dt>
          <dd>{rupiah(price)}</dd>
        </div>
        <div>
          <dt>Illustrative average error</dt>
          <dd>{rupiah(miss)}</dd>
        </div>
      </dl>
      <div
        ref={road}
        className="ask-road"
        style={
          {
            "--at": share(price),
            "--miss": share(miss),
            "--cut": share(BOUNDS.high[0]),
          } as CSSProperties
        }
      >
        {(["medium", "high"] as const).map((s) => (
          <p key={s} data-of={s} data-on={s === segment || undefined}>
            ±{BEST.error[s].toFixed(1)}%
          </p>
        ))}
        <div className="ask-lane" aria-hidden="true">
          <i data-of="medium" />
          <i data-of="high" />
          <i className="ask-span" />
          <i className="ask-pin" />
        </div>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={price}
          onChange={(e) => {
            cancel.current();
            setRolling(undefined);
            usePrice.set(+e.target.value);
          }}
          aria-label="Asking price"
          aria-valuetext={`${rupiah(price)}, illustrative average error of about ${rupiah(miss)}`}
        />
        <div className="ask-ticks" aria-hidden="true">
          {TICKS.map((b) => (
            <span key={b} style={{ "--x": share(b * 1e9) } as CSSProperties}>
              {b}
              {b === 10 && " billion"}
            </span>
          ))}
        </div>
      </div>
      <figcaption>
        The white band applies the model’s average percentage error to this price. It gives a sense
        of how far off the estimate may be, not a prediction interval. We measured error separately
        for homes up to and above Rp 1.6 billion.
      </figcaption>
    </figure>
  );
}
