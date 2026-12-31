"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  COMPETENCIES,
  HEADING,
  type Line,
  type Model,
  NARROW,
  reached,
  THICK,
  TOP_LEVEL,
  TRAINING,
  WIDE,
} from "@/lib/instruments/training";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useModel = remember<Model>("training-model", "rebuilt");

const MODELS: { model: Model; name: string; words: string }[] = [
  {
    model: "first",
    name: "Original model",
    words: "Training was stored as a competency, so a course could count towards only one.",
  },
  {
    model: "rebuilt",
    name: "Revised model",
    words: "One course can now count towards all the skills it teaches.",
  },
];
/** How long the switch stays on the first model when it shows itself. */
const SHOWS = 1500;

function Lines({ lines, on, className }: { lines: Line[]; on: number[]; className: string }) {
  return (
    <svg viewBox={`0 0 1 ${COMPETENCIES.length}`} className={className} aria-hidden="true">
      {lines.map(({ to, d, lead }) => (
        <path
          key={d}
          d={d}
          data-on={on.includes(to) || undefined}
          style={{ "--lead": lead } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** One training as a line that reaches the competencies of a job. The switch is the data model behind it. */
export function OneTraining() {
  const model = useModel();
  /** The model it shows by itself, before anybody has touched it. */
  const [itself, setItself] = useState<Model>();
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const stop = () => {
    clearTimeout(timer.current);
    setItself(undefined);
  };
  useFirstSight(stage, () => {
    if (model !== useModel.first) return;
    setItself("first");
    timer.current = window.setTimeout(stop, SHOWS);
  });

  const shown = itself ?? model;
  const on = reached(shown);
  const linked = reached(model);
  return (
    <figure
      className="instrument training"
      data-model={shown}
      style={{ "--thick": THICK, "--heading": HEADING } as CSSProperties}
    >
      <div ref={stage} className="training-stage">
        <p className="training-name">
          <small>Completed training</small>
          {TRAINING}
        </p>
        <div className="training-job">
          <p>
            <span>Required competencies</span>
            <span aria-hidden="true">Level</span>
          </p>
          <Lines lines={WIDE} on={on} className="if-wide" />
          <Lines lines={NARROW} on={on} className="if-narrow" />
          <ul>
            {COMPETENCIES.map(({ name, level }, i) => (
              <li key={name}>
                {name}
                <span className="sr-only">
                  , level {level} of {TOP_LEVEL}
                  {linked.includes(i) && ", linked to the training"}
                </span>
                <span className="training-level" aria-hidden="true">
                  {Array.from({ length: TOP_LEVEL }, (_, k) => (
                    <i key={k} data-on={k < level || undefined} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="training-say">
          <fieldset onPointerDown={stop} onFocus={stop}>
            <legend className="sr-only">Data model</legend>
            {MODELS.map((m) => (
              <label key={m.model}>
                <input
                  type="radio"
                  name="training-model"
                  aria-describedby={`training-${m.model}`}
                  checked={shown === m.model}
                  onChange={() => useModel.set(m.model)}
                />
                {m.name}
              </label>
            ))}
            <i aria-hidden="true" />
          </fieldset>
          <div className="stacked">
            {MODELS.map((m) => (
              <p key={m.model} id={`training-${m.model}`} data-on={m.model === shown || undefined}>
                {m.words}
              </p>
            ))}
          </div>
        </div>
      </div>
      <figcaption>
        A simplified diagram of the data model, with an example from the prototype.
      </figcaption>
    </figure>
  );
}
