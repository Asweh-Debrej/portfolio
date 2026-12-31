"use client";

import { useSyncExternalStore } from "react";
import { type Paint, PAINTS, systemPaint, useSettingsStore } from "@/lib/store/settingsStore";

const NAMES: Record<Paint, string> = {
  yellow: "Yellow",
  pink: "Pink",
  sky: "Sky",
  mint: "Mint",
  night: "Night",
};

/** Nothing changes these from outside; only the first render on the server differs. */
const never = () => () => {};

function usePaint() {
  const chosen = useSettingsStore((s) => s.paint);
  // Unknown until the page is alive, because it depends on the visitor's system.
  return useSyncExternalStore(
    never,
    () => chosen ?? systemPaint(),
    () => null,
  );
}

/** Five pots of paint, one for each colour the desk can have. They stand in two `places`. */
export function PaintPots({ place }: { place: "end" | "floor" }) {
  const paint = usePaint();
  const setPaint = useSettingsStore((s) => s.setPaint);
  return (
    <fieldset className="pots" data-place={place}>
      <legend className="sr-only">Colour of the desk</legend>
      <b aria-hidden="true">Paint</b>
      {PAINTS.map((p) => (
        <label key={p} className="pot" data-pot={p}>
          <input
            type="radio"
            name={`paint-${place}`}
            checked={paint === p}
            onChange={() => setPaint(p)}
          />
          <span className="sr-only">{NAMES[p]}</span>
        </label>
      ))}
    </fieldset>
  );
}
