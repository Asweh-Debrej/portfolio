"use client";

import { useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import { isStill } from "@/components/toys/kit";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, SITE_HOST } from "@/lib/site-config";

const KINDS = [
  {
    name: "A project",
    subject: "A project",
    hint: "Tell me a little about the people who’ll use it, what they use now and when you need it.",
  },
  {
    name: "A role",
    subject: "A role",
    hint: "Tell me about your team, the role and where you’re based.",
  },
  {
    name: "Research",
    subject: "Research",
    hint: "Tell me what you’re researching, what data you have and how I could help.",
  },
  {
    name: "Other",
    subject: "A message",
    hint: "Questions about anything here are welcome.",
  },
];

/** What the visitor wrote. It outlives the window, but not the visit: nothing here is stored. */
let draft = { kind: 0, text: "" };

const mailTo = ({ kind, text }: typeof draft) => {
  const body = encodeURIComponent(text.replace(/\n/g, "\r\n"));
  return `mailto:${EMAIL}?subject=${encodeURIComponent(`${KINDS[kind].subject} through ${SITE_HOST}`)}${body && `&body=${body}`}`;
};

/** The visitor's own truck. What is typed on its load goes to their mail program. */
export function Contact() {
  const [mail, setMail] = useState(draft);
  const [copied, setCopied] = useState(false);
  const truck = useRef<HTMLDivElement>(null);
  const change = (part: Partial<typeof draft>) => setMail((draft = { ...mail, ...part }));

  /** Out on the right and back in from the left, with the text still on it. */
  const roundTrip = () => {
    const el = truck.current;
    if (!el?.animate || isStill()) return;
    const { left, right } = el.getBoundingClientRect();
    const road = el.parentElement!.getBoundingClientRect();
    el.animate(
      [
        { translate: "0", easing: "cubic-bezier(0.55, 0, 0.9, 0.5)" },
        { translate: `${road.right - left}px`, offset: 0.45 },
        {
          translate: `${road.left - right}px`,
          offset: 0.45,
          easing: "cubic-bezier(0.1, 0.6, 0.3, 1)",
        },
        { translate: "0" },
      ],
      1700,
    );
  };
  const copy = () =>
    navigator.clipboard?.writeText(EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });

  return (
    <div className="contact">
      <Choice
        label="What’s on your mind?"
        shown
        name="contact-kind"
        options={KINDS.map((k, key) => ({ key, text: k.name }))}
        on={mail.kind}
        onPick={(kind) => change({ kind })}
      />
      <div className="stacked contact-hint" id="contact-hint">
        {KINDS.map((k, i) => (
          <p key={k.name} data-on={mail.kind === i || undefined}>
            {k.hint}
          </p>
        ))}
      </div>
      <div className="mail-road">
        <div ref={truck} className="mail-truck">
          <label>
            <span>Your message</span>
            <textarea
              value={mail.text}
              maxLength={1500}
              aria-describedby="contact-hint"
              onChange={(e) => change({ text: e.target.value })}
            />
          </label>
          <a href={mailTo(mail)} onClick={roundTrip}>
            Open email draft
          </a>
        </div>
      </div>
      <p>
        Your email app opens with the draft, so you can check it before sending. You can also reach
        me here:
      </p>
      <dl>
        <div>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </button>
            <span className="sr-only" role="status">
              {copied && "Address copied"}
            </span>
          </dd>
        </div>
        <div>
          <dt>LinkedIn</dt>
          <dd>
            <a href={LINKEDIN_URL}>muhamadfarhansyakir</a>
          </dd>
        </div>
        <div>
          <dt>GitHub</dt>
          <dd>
            <a href={GITHUB_URL}>Asweh-Debrej</a>
          </dd>
        </div>
      </dl>
    </div>
  );
}
