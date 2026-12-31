"use client";

import { type CSSProperties, useRef, useState } from "react";
import { useFirstSight } from "@/components/instruments/useFirstSight";

const APPLICANTS = 22;
/** Who was picked, by where they stand in the row, and what they took on. */
const PICKED = [
  { at: 0, job: "Service" },
  { at: 5, job: "Phone app" },
  { at: 10, job: "Quality" },
];
const FOURTH = { at: 15, job: "Design and web app" };

const column = (at: number) => ({ "--at": at }) as CSSProperties;

/** Twenty-two applicants in a row. Three come down to join the one who was already there. */
export function Team() {
  const figure = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  useFirstSight(figure, () => setPlay(true));

  return (
    <figure ref={figure} className="team" data-play={play || undefined}>
      <p>{APPLICANTS} applicants</p>
      <div className="team-row" aria-hidden="true">
        {Array.from({ length: APPLICANTS }, (_, i) => (
          <i key={i} data-picked={PICKED.some((p) => p.at === i) || undefined} />
        ))}
        {PICKED.map(({ at }) => (
          <b key={at} style={column(at)} />
        ))}
        <b data-own style={column(FOURTH.at)} />
      </div>
      <ul>
        {PICKED.map(({ at, job }) => (
          <li key={job} style={column(at)}>
            {job}
          </li>
        ))}
        <li style={column(FOURTH.at)}>
          {FOURTH.job}
          <span>from my own course</span>
        </li>
      </ul>
    </figure>
  );
}
