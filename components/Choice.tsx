"use client";

import { type ReactNode, useId } from "react";

interface Props<K extends string | number> {
  /** What is asked. Read out, and written above the answers when `shown`. */
  label?: string;
  shown?: boolean;
  /** The id of a sentence on the page that asks it already. */
  labelledby?: string;
  /** Groups on one page need different names. */
  name: string;
  options: readonly { key: K; text: ReactNode; says?: string }[];
  /** The chosen answer, or a list where several can be chosen. */
  on: K | readonly K[];
  onPick: (key: K) => void;
}

/**
 * Answers to choose from, on one dark field. The chosen one is yellow. A black pill that
 * stands on its own is something else: a button that does something.
 */
export function Choice<K extends string | number>({
  label,
  shown,
  labelledby,
  name,
  options,
  on,
  onPick,
}: Props<K>) {
  const id = useId();
  const many = Array.isArray(on);
  return (
    <div
      className="choice"
      role={many ? "group" : "radiogroup"}
      aria-label={shown ? undefined : label}
      aria-labelledby={shown ? id : labelledby}
    >
      {shown && <b id={id}>{label}</b>}
      <div>
        {options.map(({ key, text, says }) => (
          <label key={key}>
            <input
              type={many ? "checkbox" : "radio"}
              name={name}
              aria-label={says}
              checked={many ? on.includes(key) : on === key}
              onChange={() => onPick(key)}
            />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
