"use client";

import { type ReactNode, useState } from "react";
import type { ToyProps } from "./kit";

export interface StepsProps {
  /** What a press does, for each state it is pressed in. */
  labels: string[];
  /** What is to be seen after a press. The first one is the state at rest. */
  says: string[];
  /** Presses it needs to show itself. */
  play?: number;
  children: ReactNode;
}

/** A toy that only goes from one state to the next. The style sheet moves the drawing. */
export function Steps({ labels, says, play = 1, say, children }: StepsProps & ToyProps) {
  const [step, setStep] = useState(0);
  return (
    <button
      type="button"
      className="toy steps"
      data-play={play}
      data-step={step}
      aria-label={labels[step]}
      onClick={() => {
        const next = (step + 1) % says.length;
        setStep(next);
        say(says[next]);
      }}
    >
      {children}
    </button>
  );
}
