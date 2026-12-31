/**
 * One monthly report between the official who files it and the auditor who checks it.
 *
 * The rules of the In-Jabar prototype: every attachment gets its own answer, a report is
 * closed or returned only once all of them have one, a single refusal returns it, and a
 * returned report keeps the answers that still stand.
 */

export type Answer = "yes" | "no" | null;
export type Stage = "filing" | "overdue" | "noticed" | "checking" | "returned" | "accepted";

export interface Report {
  stage: Stage;
  answers: Answer[];
  /** Attachments the official has replaced after a refusal. */
  replaced: number[];
}

/** When a photo was taken, and when its replacement was. Papers carry no stamp. */
export const ATTACHMENTS = [
  { name: "Payment papers" },
  { name: "Progress papers" },
  { name: "Photo 1", taken: "12 Sep, 09:41", again: "2 Oct, 08:15" },
  { name: "Photo 2", taken: "12 Sep, 09:44", again: "2 Oct, 08:17" },
  { name: "Photo 3", taken: "26 Sep, 15:20", again: "2 Oct, 08:22" },
];

export const DRAFT: Report = {
  stage: "filing",
  answers: ATTACHMENTS.map(() => null),
  replaced: [],
};

/** Who has it, and so who can do something about it. */
export const holder = (stage: Stage) =>
  stage === "checking" || stage === "accepted" ? "auditor" : "official";

export const unanswered = (r: Report) => r.answers.filter((a) => a === null).length;
export const refused = (r: Report) => r.answers.filter((a) => a === "no").length;

export const answer = (r: Report, i: number, to: Answer): Report => ({
  ...r,
  answers: r.answers.map((a, k) => (k === i ? to : a)),
});

/** The official puts something new in the place of what was refused. */
export const replace = (r: Report, i: number): Report => ({
  ...answer(r, i, null),
  replaced: [...r.replaced, i],
});

/** The auditor is done. Nothing happens while an answer is missing. */
export const close = (r: Report): Report =>
  r.stage !== "checking" || unanswered(r)
    ? r
    : { ...r, stage: refused(r) ? "returned" : "accepted" };
