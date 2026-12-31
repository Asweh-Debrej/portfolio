"use client";

import { useState } from "react";

const SCALES = [
  { name: "Incoming scale", kg: "12,610" },
  { name: "Outgoing scale", kg: "6,200" },
];
/** What follows, by which of the two cables are in. */
const SAYS = {
  "true,true": "Both scales are read, and it makes no difference whether the window is open.",
  "true,false":
    "The outgoing scale shows a dash, so nobody can save an old number. The incoming one goes on weighing.",
  "false,true":
    "The incoming scale shows a dash, so nobody can save an old number. The outgoing one goes on weighing.",
  "false,false": "Nothing can be weighed. When a cable is back, the program reconnects by itself.",
};

/** Two scales on one computer, and what is left when a cable comes out. */
export function TwoScales() {
  const [plugs, setPlugs] = useState([true, true]);
  return (
    <div className="cables">
      {SCALES.map(({ name, kg }, i) => (
        <div key={name} className="cable" data-in={plugs[i] || undefined}>
          <p>
            {name}
            <b>
              {plugs[i] ? kg : "–"}
              <small>kg</small>
            </b>
          </p>
          <label>
            <input
              type="checkbox"
              checked={plugs[i]}
              onChange={() => setPlugs((was) => was.map((on, k) => (k === i ? !on : on)))}
              aria-label={`Cable of the ${name.toLowerCase()}`}
            />
            <i />
            <span aria-hidden="true">{plugs[i] ? "Pull it out" : "Plug it in"}</span>
          </label>
        </div>
      ))}
      <div className="stacked cables-say" aria-live="polite">
        {Object.entries(SAYS).map(([key, text]) => (
          <p key={key} data-on={key === String(plugs) || undefined}>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}
