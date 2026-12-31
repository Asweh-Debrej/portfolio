import type { ReactNode } from "react";

interface AnswerProps {
  /** The answer in a word or two, set large. */
  says: string;
  to: string;
  children: ReactNode;
}

/** A question of the research with its answer first, and what the answer rests on. */
export function Answer({ says, to, children }: AnswerProps) {
  return (
    <section className="answer">
      <h3>
        <span>{to}</span> <b>{says}</b>
      </h3>
      <div>{children}</div>
    </section>
  );
}
