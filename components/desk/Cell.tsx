"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { RigShape } from "@/components/panes/Rig";
import { TOYS } from "@/components/toys";
import { isStill } from "@/components/toys/kit";
import { Steps, type StepsProps } from "@/components/toys/Steps";
import { rigStyle } from "@/lib/work-colors";
import { isWide } from "@/lib/workspace/wide";

interface Props {
  /** The name of a toy that brings its own script, */
  toy?: string;
  /** or a drawing that goes through a few states. */
  steps?: StepsProps;
  name: string;
  accent: string;
  what: string;
  /** What stands under the name before the toy says anything, if that is not `what`. */
  words?: string;
  href: string;
  className?: string;
  style?: CSSProperties;
  /** Where it takes its turn on the first screen, which on a desk is in view all at once. */
  greet?: number;
  /** Whether it makes room for an open window. */
  stepsAside?: boolean;
  /** Whether it has already done so when the page arrives. */
  tucked?: boolean;
}

/** Milliseconds between coming into view and playing by itself. */
const SOON = 500;
/** Between two presses of a toy that needs two to show what it does. */
const HOLD = 1700;

/**
 * One work on the desk: a toy that runs where it stands, and above it a truck with
 * its name, which opens the work. The words under the name say what the work is, until somebody plays:
 * then they say what the toy just did. For a screen reader the link keeps its
 * name, and the change is a status of its own.
 */
export function Cell({
  toy,
  steps,
  name,
  accent,
  what,
  words = what,
  href,
  className = "",
  style,
  greet = SOON,
  stepsAside,
  tucked,
}: Props) {
  const root = useRef<HTMLLIElement>(null);
  /** Nobody asked for what it does by itself, so it has nothing to say about that. */
  const asked = useRef(false);
  const itself = useRef(false);
  const [said, setSaid] = useState("");
  const say = useCallback((words: string) => {
    if (asked.current) setSaid(words);
  }, []);
  const Toy = toy && TOYS[toy];

  useEffect(() => {
    const el = root.current!;
    const target = el.querySelector(".toy")!;
    if (isStill()) return;
    let timer = 0;
    const stop = () => {
      seen.disconnect();
      clearTimeout(timer);
      el.removeEventListener("pointerdown", stop);
    };
    /** Behind a window, or on a phone behind an open work, it can wait. */
    const isAway = () => document.hidden || el.dataset.tucked !== undefined;
    const play = (button: HTMLElement, presses: number) => {
      if (isAway()) return;
      seen.disconnect();
      itself.current = true;
      button.click();
      itself.current = false;
      if (presses > 1) timer = window.setTimeout(() => play(button, presses - 1), HOLD);
      else stop();
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (!entry.isIntersecting) return;
        const button = [...el.querySelectorAll<HTMLElement>("[data-play]")].find(
          (b) => b.offsetWidth,
        );
        if (!button) return;
        const presses = Number(button.dataset.play) || 1;
        timer = window.setTimeout(() => play(button, presses), isWide() ? greet : SOON);
      },
      // What lies behind the floor is not in view.
      { threshold: 0.7, rootMargin: "0px 0px -60px" },
    );
    seen.observe(target);
    // Somebody already found it, so it does not need to show itself.
    el.addEventListener("pointerdown", stop);
    return stop;
  }, [greet]);

  return (
    <li
      ref={root}
      className={`cell ${className}`}
      style={style}
      data-room={stepsAside}
      data-tucked={tucked ? "" : undefined}
      onClickCapture={() => {
        if (!itself.current) asked.current = true;
      }}
    >
      {Toy && <Toy say={say} />}
      {steps && <Steps {...steps} say={say} />}
      <a className="plate" href={href}>
        <RigShape name={name} style={rigStyle(accent, "desk")} />{" "}
        <span className="plate-words" aria-hidden={said ? true : undefined}>
          {said || words}
        </span>
        {said && <span className="sr-only">{what}</span>}
      </a>
      <span className="sr-only" role="status">
        {said}
      </span>
    </li>
  );
}
