"use client";

import { useRef } from "react";
import { Mark } from "@/components/toys/kit";
import {
  answer,
  ATTACHMENTS,
  close,
  DRAFT,
  holder,
  refused,
  replace,
  type Report,
  type Stage,
  unanswered,
} from "@/lib/instruments/report";
import { remember } from "@/lib/store/instrumentStore";

const TEXT: Record<Stage, { status: string; words: string }> = {
  filing: {
    status: "Draft",
    words:
      "The official prepares a monthly report on a phone. Photos taken through the app include the time and address.",
  },
  overdue: {
    status: "Not sent",
    words:
      "It’s October, and the September report hasn’t arrived. The auditor can prepare a formal notice.",
  },
  noticed: {
    status: "Not sent",
    words: "The auditor sends a notice in their own words. The report is still overdue.",
  },
  checking: {
    status: "Not checked yet",
    words: "The auditor has to check each attachment before accepting the report.",
  },
  returned: {
    status: "Needs revision",
    words:
      "One rejected attachment is enough to send the report back. The official only needs to replace the rejected item, not the ones already approved.",
  },
  accepted: {
    status: "Accepted",
    words: "All attachments are approved. The acceptance date is on record.",
  },
};

const useReport = remember("report", DRAFT);
const { set } = useReport;

/** What the one large button does next. Without a second part it has to wait. */
function next(report: Report): [label: string, act?: () => void] {
  const { stage } = report;
  const missing = unanswered(report);
  const back = refused(report);
  if (stage === "overdue") return ["Send the notice", () => set({ ...report, stage: "noticed" })];
  if (stage === "accepted") return ["Start over", () => set(DRAFT)];
  if (stage === "checking") {
    if (missing) return [`${missing} still to check`];
    return [back ? "Send it back" : "Accept the report", () => set(close(report))];
  }
  if (stage === "returned" && back)
    return [back > 1 ? "Replace the rejected attachments" : "Replace attachment"];
  return [
    stage === "returned" ? "Send it again" : "Send the report",
    () => set({ ...report, stage: "checking" }),
  ];
}

/** The report stands on a road between two people and moves to whoever has to act. */
export function MonthlyReport() {
  const report = useReport();
  const main = useRef<HTMLButtonElement>(null);
  const { stage, answers, replaced } = report;
  const { status, words } = TEXT[stage];
  const [label, act] = next(report);
  const at = holder(stage);

  /** For buttons that are gone once they have been pressed. */
  const andGoOn = (to: Report) => {
    set(to);
    main.current!.focus({ preventScroll: true });
  };

  return (
    <figure className="instrument monthly" data-at={at} data-stage={stage}>
      <div className="monthly-stage">
        <div className="monthly-run">
          <div className="monthly-sheet">
            <p>
              <b>September</b> <span>{status}</span>
            </p>
            <ul>
              {ATTACHMENTS.map(({ name, taken, again }, i) => {
                const said = answers[i];
                const anew = replaced.includes(i);
                return (
                  <li key={name}>
                    <span>
                      {name} <small>{taken ? (anew ? again : taken) : anew && "New version"}</small>
                    </span>
                    {stage === "checking" ? (
                      <>
                        {(["yes", "no"] as const).map((a) => (
                          <button
                            key={a}
                            type="button"
                            aria-pressed={said === a}
                            aria-label={`${a === "yes" ? "Approve" : "Reject"} ${name}`}
                            onClick={() => set(answer(report, i, said === a ? null : a))}
                          >
                            <Mark yes={a === "yes"} />
                          </button>
                        ))}
                      </>
                    ) : (
                      <>
                        {stage === "returned" && said === "no" && (
                          <button
                            type="button"
                            className="button"
                            onClick={() => andGoOn(replace(report, i))}
                          >
                            Replace<span className="sr-only"> {name}</span>
                          </button>
                        )}
                        {said && (
                          <i data-said={said}>
                            <span className="sr-only">
                              {said === "yes" ? "Approved" : "Rejected"}
                            </span>
                            <Mark yes={said === "yes"} />
                          </i>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="monthly-road">
          <span>The official</span>
          <span>The auditor</span>
        </div>
        <div className="monthly-say">
          <p aria-live="polite">{words}</p>
          <button ref={main} type="button" className="button" aria-disabled={!act} onClick={act}>
            {label}
          </button>
          {stage === "filing" && (
            <button
              type="button"
              className="as-link"
              onClick={() => andGoOn({ ...report, stage: "overdue" })}
            >
              Let the month end
            </button>
          )}
        </div>
      </div>
      <figcaption>
        The process we designed, drawn with a made-up report. This is not the app itself.
      </figcaption>
    </figure>
  );
}
