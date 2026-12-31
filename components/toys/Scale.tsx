"use client";

import { useEffect, useRef, useState } from "react";
import { isStill, type ToyProps } from "./kit";

/** The same truck on the scale twice, and the load that is left over. */
export const WEIGHINGS = [
  { kg: 13450, words: "Loaded truck" },
  { kg: 6200, words: "Same truck, empty" },
  { kg: 7250, words: "Net load" },
];
const SETTLES_IN = 1900;

/** The reading swings like a truck on its springs, then stands still. */
export function Scale({ say }: ToyProps) {
  const [shown, setShown] = useState(WEIGHINGS[0].kg);
  const at = useRef(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const weigh = () => {
    const from = shown;
    at.current = (at.current + 1) % WEIGHINGS.length;
    const { kg, words } = WEIGHINGS[at.current];
    cancelAnimationFrame(raf.current);
    if (isStill()) {
      setShown(kg);
      return say(words);
    }
    say("Settling");
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const s = (now - start) / 1000;
      if (now - start >= SETTLES_IN) {
        setShown(kg);
        return say(words);
      }
      setShown(Math.round((kg + (from - kg) * Math.exp(-s * 3.6) * Math.cos(s * 9)) / 10) * 10);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      className="toy scale"
      data-play
      onClick={weigh}
      aria-label="Weigh the truck again"
    >
      <span>{shown.toLocaleString("en")}</span>
      <small>kg</small>
    </button>
  );
}
