"use client";

import type { CSSProperties } from "react";
import { Digger } from "@/components/toys/kit";
import {
  type Doing,
  flip,
  hours,
  type Machine,
  MORNING,
  OPENS,
  seen,
  type Site,
  totals,
} from "@/lib/instruments/machine";
import { remember } from "@/lib/store/instrumentStore";

const useMachine = remember("machine", MORNING);

const SWITCHES: [keyof Site, string][] = [
  ["engine", "Engine"],
  ["digging", "Digging"],
  ["wired", "Ignition signal"],
  ["sky", "Open sky"],
  ["signal", "Mobile signal"],
];
const WORDS = { working: "Working", idling: "Idling", off: "Off", offline: "Offline" };
const NAMES: Record<Doing | "blank", string> = {
  working: "Working",
  idling: "Idling",
  off: "Off",
  blank: "Silent",
};

/** The reasoning behind the word, for whoever sits at the dashboard. */
function because({ site, late }: Machine) {
  const { engine, wired, sky, signal } = site;
  if (!signal) {
    return engine
      ? "No report for ten minutes. The gap stays until the tracker reports again."
      : "No report for 70 minutes. A tracker with the engine off is allowed more time than the usual ten minutes.";
  }
  if (late)
    return "The tracker is back online and has sent its stored records. The gap in its history has been filled in.";
  const gps = sky ? "" : " GPS is lost, so the last known position is shown in grey.";
  if (!engine) return `The engine is off, so the tracker reports less often.${gps}`;
  if (!wired)
    return sky
      ? "No ignition signal, but the battery reads 28 V. At 26 V or more, the system counts the engine as running."
      : `No ignition signal, but the battery voltage indicates the engine is running.${gps}`;
  return `The engine is on and the machine is ${site.digging ? "moving" : "standing still"}.${gps}`;
}

/** Switches at a machine out in the field, and what the office makes of the signals it gets. */
export function MachineWatch() {
  const machine = useMachine();
  const { site, day } = machine;
  const state = seen(site);
  const sum = totals(day);
  const press = (key: keyof Site) => useMachine.set(flip(useMachine.get(), key));
  return (
    <figure className="instrument watch">
      <div className="watch-office">
        <div className="watch-says" data-seen={state} aria-live="polite">
          <p>
            <span className="sr-only">The dashboard says </span>
            {WORDS[state]}
          </p>
          <p>{because(machine)}</p>
        </div>
        <div className="watch-day" aria-hidden="true">
          {day.map((h, i) => (
            <i
              key={i}
              data-doing={h.doing}
              data-heard={h.heard || undefined}
              style={{ "--i": i } as CSSProperties}
            />
          ))}
          <svg
            viewBox="-.5 -.5 1.72 1"
            style={{ "--i": day.length } as CSSProperties}
            data-lost={!site.sky || !site.signal || undefined}
          >
            <Digger
              color="var(--body)"
              tracks="var(--tracks)"
              className={state === "working" ? `dig-${day.length % 2}` : undefined}
            />
          </svg>
        </div>
        <div className="watch-hours" aria-hidden="true">
          {[0, 6, 12, 18, 24].map((i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {OPENS + i / 2}:00
            </span>
          ))}
        </div>
        <dl>
          {(Object.keys(NAMES) as (Doing | "blank")[]).map((k) => (
            <div key={k} data-doing={k}>
              <dt>{NAMES[k]}</dt>
              <dd>{hours(sum[k])}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="watch-site" role="group" aria-labelledby="watch-site">
        <h2 id="watch-site">At the machine</h2>
        {SWITCHES.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="switch"
            aria-checked={site[key]}
            onClick={() => press(key)}
          >
            <i />
            {label}
          </button>
        ))}
      </div>
      <figcaption>
        Every switch advances the clock by half an hour. The machine and its day are fictional, but
        the rules are from the actual app.{" "}
        {day.length !== MORNING.day.length && (
          <button type="button" className="as-link" onClick={useMachine.reset}>
            Start over
          </button>
        )}
      </figcaption>
    </figure>
  );
}
