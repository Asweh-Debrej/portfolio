"use client";

import { useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import {
  type Answers,
  DAYS,
  FOCUS,
  HANNA,
  PLANS,
  question,
  toggleDay,
  TORN,
  trainsOn,
} from "@/lib/instruments/application";
import { remember } from "@/lib/store/instrumentStore";
import { useFirstSight } from "./useFirstSight";

const useAnswers = remember<Answers>("application", HANNA);

const keysOf = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];

/** Words that come from an answer. They are marked again when the answer changes. */
const Said = ({ children }: { children: string }) => <mark key={children}>{children}</mark>;

/** Three questions from the form of the coach, and the message that comes out of them. */
export function Application() {
  const answers = useAnswers();
  const { focus, days, plan } = answers;
  const paper = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useFirstSight(paper, () => setSeen(true));
  const { asks } = PLANS[plan];
  const asked = question(answers);

  return (
    <figure className="instrument application" data-seen={seen || undefined}>
      <div className="application-form">
        <Choice
          label="Main focus"
          shown
          name="application-focus"
          options={keysOf(FOCUS).map((key) => ({ key, text: FOCUS[key].label }))}
          on={focus}
          onPick={(key) => useAnswers.set({ focus: key })}
        />
        <Choice
          label="Training days"
          shown
          name="application-days"
          options={DAYS.map((day, key) => ({ key, text: day.slice(0, 3), says: day }))}
          on={days}
          onPick={(i) => useAnswers.set({ days: toggleDay(useAnswers.get(), i) })}
        />
        <Choice
          label="Plan"
          shown
          name="application-plan"
          options={keysOf(PLANS).map((key) => ({ key, text: PLANS[key].label }))}
          on={plan}
          onPick={(key) => useAnswers.set({ plan: key })}
        />
      </div>
      <div ref={paper} className="application-message" aria-live="polite">
        <p>Hi Dimas, I’m Hanna Brandt.</p>
        <p>
          Age: 34
          <br />
          Nationality: German
          <br />
          Occupation: Product designer
        </p>
        <p>
          I’ve been powerlifting for a while{FOCUS[focus].lead} <Said>{FOCUS[focus].phrase}</Said>.{" "}
          {FOCUS[focus].note}
        </p>
        <p>
          I train <Said>{trainsOn(days)}</Said> at the gym.
        </p>
        <p>
          {asks ? (
            <>
              I’m interested in <Said>{asks}</Said>.
            </>
          ) : asked === TORN ? (
            <>
              I’m <Said>not sure which plan to pick</Said>.
            </>
          ) : (
            <>
              Could you <Said>help me choose a plan</Said>?
            </>
          )}{" "}
          <Said>{asked}</Said>
        </p>
        <p>
          Thanks,
          <br />
          Hanna Brandt
        </p>
      </div>
      <figcaption>
        A shorter version of the form, using a fictional applicant. Nothing is sent.
      </figcaption>
    </figure>
  );
}
