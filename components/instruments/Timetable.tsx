"use client";

import type { CSSProperties } from "react";
import {
  clashes,
  COURSES,
  CREDITS,
  DAYS,
  FIRST_HOUR,
  FIRST_PICKS,
  hoursOf,
  LAST_HOUR,
  type Meeting,
  MOST_CREDITS,
} from "@/lib/instruments/timetable";
import { remember } from "@/lib/store/instrumentStore";

const usePicks = remember("picks", FIRST_PICKS);

/** Where a stretch of time lies, counted in days and hours of the week. */
const place = ({ day, from, to }: Meeting) =>
  ({ "--day": day, "--from": from - FIRST_HOUR, "--hours": to - from }) as CSSProperties;

/** No course has more meetings a week than this. */
const MOST = Math.max(...COURSES.flatMap((c) => c.classes.map((k) => k.meets.length)));

/** Six courses and one week. Choosing another class moves its hours, and two in one place turn red. */
export function Timetable() {
  const picks = usePicks();
  const hits = clashes(picks);
  const pick = (course: number, to: number) =>
    usePicks.set(picks.map((p, i) => (i === course ? to : p)));

  return (
    <figure className="instrument week-plan">
      <div className="week-grid" aria-hidden="true">
        <div className="week-hours">
          {Array.from({ length: (LAST_HOUR - FIRST_HOUR) / 2 }, (_, i) => (
            <span key={i}>{FIRST_HOUR + 2 * i}</span>
          ))}
        </div>
        <div className="week-days">
          {DAYS.map((d) => (
            <b key={d}>{d.slice(0, 3)}</b>
          ))}
        </div>
        <div className="week-lanes">
          {DAYS.map((d) => (
            <i key={d} />
          ))}
          {COURSES.flatMap(({ short, color, classes }, i) => {
            const { meets } = classes[picks[i]];
            // Every course keeps as many blocks as it can ever need, so that they move and do not jump.
            return Array.from({ length: MOST }, (_, k) => (
              <span
                key={`${short}${k}`}
                data-off={!meets[k] || undefined}
                style={place(meets[k] ?? meets[0])}
              >
                <em style={{ background: color }}>{short}</em>
              </span>
            ));
          })}
          {hits.map((h) => (
            <span key={`${h.day}${h.from}`} className="week-clash" style={place(h)}>
              <em>Clash</em>
            </span>
          ))}
        </div>
      </div>
      <div className="week-choice">
        <h2>Choose a class for every course</h2>
        {COURSES.map((c, i) => (
          <fieldset key={c.name} style={{ "--c": c.color } as CSSProperties}>
            <legend>{c.name}</legend>
            {c.classes.map((k, at) => (
              <label key={k.code}>
                <input
                  type="radio"
                  name={`week-${i}`}
                  checked={picks[i] === at}
                  onChange={() => pick(i, at)}
                />
                <span>
                  <span className="sr-only">Class </span>
                  {k.code}
                  <span className="sr-only">, {hoursOf(k.meets)}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ))}
        <p aria-live="polite">
          <b>
            {hits.length === 0
              ? "No clashes"
              : hits.length === 1
                ? "1 clash"
                : `${hits.length} clashes`}
          </b>
          <span className="sr-only">
            {hits.map(
              (h) => ` ${hoursOf([h])}: ${h.courses.map((c) => COURSES[c].name).join(" and ")}.`,
            )}
          </span>{" "}
          {CREDITS} of {MOST_CREDITS} credits
        </p>
      </div>
      <figcaption>
        The made-up semester from the pictures below.{" "}
        {picks.some((p, i) => p !== FIRST_PICKS[i]) && (
          <button type="button" className="as-link" onClick={usePicks.reset}>
            Start over
          </button>
        )}
      </figcaption>
    </figure>
  );
}
