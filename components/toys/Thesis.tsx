"use client";

import { type CSSProperties, useState } from "react";
import type { ToyProps } from "./kit";

/**
 * Levels four assessors gave indicator 4 of the same case, from the appendix of
 * the thesis: first by judgement, then with the checklist of evidence.
 */
const JUDGED = [5, 2, 3, 2];
const COUNTED = [1, 1, 0, 0];
const NAMES = ["A", "B", "C", "D"];

/** Four people on a scale painted on the road: far apart, or almost together. */
export function Thesis({ say }: ToyProps) {
  const [counted, setCounted] = useState<boolean>();
  const levels = counted ? COUNTED : JUDGED;

  const press = () => {
    setCounted(!counted);
    say(counted ? "By judgement: 5, 2, 3 and 2" : "By checklist: 1, 1, 0 and 0");
  };
  return (
    <button
      type="button"
      className="toy ratings"
      data-play
      data-counted={counted}
      onClick={press}
      aria-label={counted ? "Rate the case by judgement" : "Rate the case by checklist"}
    >
      <span className="ratings-scale">
        {[0, 1, 2, 3, 4, 5].map((v) => (
          <span key={v}>{v}</span>
        ))}
      </span>
      {levels.map((v, i) => (
        <span
          key={NAMES[i]}
          className="rating"
          style={
            {
              "--v": v,
              "--k": levels.slice(0, i).filter((o) => o === v).length,
              "--i": i,
            } as CSSProperties
          }
        >
          <b>{NAMES[i]}</b>
        </span>
      ))}
    </button>
  );
}
