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
      "The official in charge fills this in every month, on a phone. Photos are taken inside the app, so each one carries its time and address.",
  },
  overdue: {
    status: "Not sent",
    words:
      "It is October and nothing has come in. The auditor’s page shows it as missing and offers to send a formal notice.",
  },
  noticed: {
    status: "Not sent",
    words: "The notice goes to the official, in the auditor’s own words. The report is still due.",
  },
  checking: {
    status: "Not checked yet",
    words:
      "Now it is with the auditor. Every attachment gets its own answer, and nothing can be closed while one is missing.",
  },
  returned: {
    status: "Needs revision",
    words:
      "One refusal is enough to send a report back. The other answers stand, so only this has to be done again.",
  },
  accepted: { status: "Accepted", words: "All five are approved, and the date is on record." },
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
    return [back > 1 ? "Replace what was refused" : "Replace the refused one"];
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
                            aria-label={`${a === "yes" ? "Approve" : "Refuse"} ${name}`}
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
                              {said === "yes" ? "Approved" : "Refused"}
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
