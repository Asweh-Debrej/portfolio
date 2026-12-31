"use client";

import { type CSSProperties, useState } from "react";
import { Truck } from "@/components/toys/kit";
import { at, CAREER, endOf, nowOf, period, TODAY, YEARS } from "@/lib/career";
import { Rig } from "@/components/panes/Rig";

/** One road for everything Farhan has done since 2021, side by side. What still goes on runs past the line of today and out of the picture. */
export function Years() {
  const [on, setOn] = useState(CAREER.length - 1);
  return (
    <figure className="instrument years">
      <fieldset>
        <legend className="sr-only">Studies, jobs and projects since 2021</legend>
        <div className="years-of" aria-hidden="true">
          {YEARS.map((y) => (
            <span key={y} style={{ "--x": at(`${y}-01`) } as CSSProperties}>
              {y}
            </span>
          ))}
          <span data-now style={{ "--x": at(TODAY) } as CSSProperties}>
            Now
          </span>
        </div>
        {CAREER.map((c, i) => (
          <label
            key={c.id}
            data-open={!c.to || undefined}
            data-late={at(c.from) > 0.6 || undefined}
            data-long={endOf(c) - at(c.from) > 0.5 || undefined}
            style={{ "--x": at(c.from), "--to": endOf(c), "--now": nowOf(c) } as CSSProperties}
          >
            <input type="radio" name="years" checked={on === i} onChange={() => setOn(i)} />
            <span className="years-road">
              {on === i && (
                <svg viewBox="-.66 -.5 1.4 1" aria-hidden="true">
                  <Truck color="var(--on)" load={0.76} />
                </svg>
              )}
            </span>
            <b>{c.name}</b>
          </label>
        ))}
      </fieldset>
      <div className="stacked" aria-live="polite">
        {CAREER.map((c, i) => (
          <div key={c.id} data-on={on === i || undefined}>
            <h2>{c.title}</h2>
            <p>
              <span>{period(c)}.</span> {c.text}
            </p>
            <ul>
              {c.works.map((slug) => (
                <li key={slug}>
                  <Rig slug={slug} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  );
}
