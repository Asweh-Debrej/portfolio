"use client";

import type { CSSProperties } from "react";
import { list, RATINGS } from "@/lib/instruments/ratings";
import { remember } from "@/lib/store/instrumentStore";

/** The papers assessors got on this point, shortened. */
const PAPERS = [
  [
    "Who does what",
    "Set down in a decree that was not updated when the contractor was reorganised.",
  ],
  [
    "Rules for developers",
    "Branching is written down. Deployment, security and handling user data are not.",
  ],
  ["Meetings with management", "Three out of four took place. Part of what was decided got done."],
  ["Checks on the rules", "No reports found."],
];
/** What the regulation says about each level on this point, shortened. */
const LEVELS = [
  "There is no policy, or it is made up along the way.",
  "A policy is in force and covers the stages of building software.",
  "The policy is worked out in detail and shared with every unit as the standard.",
  "The policy works across units, is checked, and is reviewed regularly.",
  "The policy keeps being improved as needs and technology change.",
];
const { chosen, counted } = RATINGS[0];

/** The visitor's own level, 0 before there is one. */
const useMine = remember("my-level", 0);

/** The case from the study. The visitor judges it first, then sees what four assessors said. */
export function OneCase() {
  const mine = useMine();
  return (
    <figure className="case">
      <dl>
        {PAPERS.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <div role="radiogroup" aria-labelledby="case-question">
        <h3 id="case-question">Which level would you give it?</h3>
        {LEVELS.map((text, i) => (
          <label key={text}>
            <input
              type="radio"
              name="case-level"
              checked={mine === i + 1}
              onChange={() => useMine.set(i + 1)}
            />
            <span>
              <b>{i + 1}</b>
              {text}
              {mine > 0 &&
                chosen.map(
                  (v, k) =>
                    v === i + 1 && <i key={k} style={{ "--i": k } as CSSProperties} aria-hidden />,
                )}
            </span>
          </label>
        ))}
      </div>
      <div className="stacked case-says" aria-live="polite">
        <p data-on={!mine || undefined}>Four people in the study answered this too.</p>
        <p data-on={mine > 0 || undefined}>
          The four people in the study chose {list(chosen)}. When they filled in the checklist
          instead, it gave {list(counted)}.
        </p>
      </div>
    </figure>
  );
}
