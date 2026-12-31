"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { listProjects } from "@/lib/projects";
import { markColor } from "@/lib/work-colors";

interface Hit {
  href: string;
  name: string;
  what: string;
  color?: string;
  /** Everything a visitor might type for it. */
  words: string;
}

/** What is compared: no capitals, and the apostrophe that a keyboard types. */
const plain = (text: string) => text.toLowerCase().replaceAll("’", "'");

const HITS: Hit[] = [
  {
    href: "/projects/",
    name: "All work",
    what: "Every project in one list",
    words: "projects portfolio list",
  },
  {
    href: "/about/",
    name: "About",
    what: "Who I am and what I do",
    words: "profile bio farhan syakir asweh aan",
  },
  {
    href: "/resume/",
    name: "Resume",
    what: "Experience, education and resume PDF",
    words: "cv pdf experience education skills",
  },
  {
    href: "/contact/",
    name: "Contact",
    what: "Email, LinkedIn and GitHub",
    words: "email mail hire write linkedin github",
  },
  ...listProjects().map((p) => ({
    href: `/projects/${p.slug}/`,
    name: p.name,
    what: p.what,
    color: markColor(p.accent),
    words: [p.title, p.lead, p.role, p.audience, p.year, ...p.tags, ...p.stack].join(" "),
  })),
].map((h) => ({ ...h, words: plain(`${h.name} ${h.what} ${h.words}`) }));

const score = ({ name }: Hit, query: string) =>
  plain(name).startsWith(query) ? 2 : plain(name).includes(query) ? 1 : 0;

/** Finds a work or a page by any word that belongs to it. */
export function Find({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);
  const list = useId();

  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
  }, []);

  const terms = plain(query).split(/\s+/).filter(Boolean);
  const hits = HITS.filter((h) => terms.every((term) => h.words.includes(term)))
    .sort((a, b) => (terms[0] ? score(b, terms[0]) - score(a, terms[0]) : 0))
    .slice(0, 7);

  const go = (hit: Hit | undefined) => {
    if (!hit) return;
    dialog.current!.close();
    document.getElementById(`${list}-${hit.href}`)?.click();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      setPicked((p) => (p + step + hits.length) % Math.max(1, hits.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(hits[picked]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="find"
      aria-label="Find a work or a page"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <input
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={list}
        aria-activedescendant={hits[picked] ? `${list}-${hits[picked].href}` : undefined}
        aria-label="Find"
        placeholder="Rust, Japanese, resume"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPicked(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={list} role="listbox" aria-label="Results">
        {hits.map((h, i) => (
          <li key={h.href} role="presentation">
            <a
              id={`${list}-${h.href}`}
              role="option"
              aria-selected={i === picked}
              tabIndex={-1}
              href={h.href}
              style={h.color ? ({ "--c": h.color } as CSSProperties) : undefined}
              onPointerMove={() => setPicked(i)}
              onClick={() => dialog.current!.close()}
            >
              <b>{h.name}</b>
              <span>{h.what}</span>
            </a>
          </li>
        ))}
      </ul>
      {!hits.length && <p>Nothing here has that word.</p>}
    </dialog>
  );
}
