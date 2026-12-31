"use client";

import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import { isStill } from "@/components/toys/kit";
import { listProjects, type ProjectMeta, WEIGHTS } from "@/lib/projects";
import { AUDIENCES, PARTS } from "@/lib/projects-types";
import pieces from "@/lib/pieces.json";
import { inkOn, rigStyle } from "@/lib/work-colors";
import { RigShape } from "./Rig";

interface Group {
  title: string;
  /** What changed for these people, no more than can be shown. */
  note?: string;
  works: ProjectMeta[];
  size?: "main" | "small";
}

const NOTES: Record<(typeof AUDIENCES)[number], string> = {
  Companies:
    "Two of these are in use: the weighbridge software at one site, and the monitoring on working excavators and bulldozers. The coach’s website is live.",
  Government: "These ended as working prototypes and a thesis. No agency relies on them today.",
  Learners:
    "More than 150 students signed up for the timetable planner during its pilot. TanoshiGo is in public beta.",
  Research: "A published paper, and a robot that reached the national round.",
  Players: "All four can be downloaded or opened for free.",
  Everyone: "Not released yet.",
};

const works = listProjects();
const years = [...new Set(works.map((w) => w.year))].sort((a, b) => b - a);
const smaller = WEIGHTS.first + WEIGHTS.road;

const ORDERS: { name: string; groups: Group[] }[] = [
  {
    name: "Main first",
    groups: [
      { title: "", works: works.slice(0, WEIGHTS.first), size: "main" },
      { title: "More works", works: works.slice(WEIGHTS.first, smaller) },
      { title: "Smaller works", works: works.slice(smaller), size: "small" },
    ],
  },
  {
    name: "For whom",
    groups: AUDIENCES.map((a) => ({
      title: a,
      note: NOTES[a],
      works: works.filter((w) => w.audience === a),
    })),
  },
  {
    name: "My part",
    groups: PARTS.map((p) => ({ title: p, works: works.filter((w) => w.part === p) })),
  },
  {
    name: "Year",
    groups: years.map((y) => ({ title: String(y), works: works.filter((w) => w.year === y) })),
  },
];

/** Where every work stands on the screen. */
const placesIn = (list: HTMLElement) =>
  new Map(
    [...list.querySelectorAll<HTMLElement>("[data-slug]")].map((el) => [
      el.dataset.slug!,
      { el, top: el.getBoundingClientRect().top },
    ]),
  );
/** Nothing comes from further away than this, or it would only flash past. */
const FAR = 700;

interface Piece {
  file: string;
  w: number;
  h: number;
  /** It runs on beyond the right side. */
  edge?: boolean;
  /** It stands on the ground. */
  floor?: boolean;
}

/** One work on a field of its colour: its truck, a few words and its toy. */
function Lane({ work: w }: { work: ProjectMeta }) {
  const { file, edge, floor, ...size }: Piece = pieces[w.slug as keyof typeof pieces];
  return (
    <a
      href={`/projects/${w.slug}/`}
      style={{ "--lane": w.accent, "--lane-ink": inkOn(w.accent) } as CSSProperties}
    >
      <RigShape name={w.name} style={rigStyle(w.accent, w.accent)} />
      <span className="all-words">
        <b>{w.what}</b>
        <span>{w.status}</span>
        <small>
          {w.role}, {w.year}
        </small>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
      <img
        src={`/pieces/${file}`}
        width={size.w}
        height={size.h}
        // The style sheet keeps this much room for it, or the list would jump.
        style={{ "--w": size.w, "--h": size.h } as CSSProperties}
        alt=""
        loading="lazy"
        decoding="async"
        data-edge={edge}
        data-floor={floor}
      />
    </a>
  );
}

/**
 * Every work in one list. In my own order the size says how much it weighs. In another
 * order they change lanes until each has its new place.
 */
export function AllWork() {
  const [order, setOrder] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const before = useRef<ReturnType<typeof placesIn> | null>(null);

  const sort = (to: number) => {
    before.current = isStill() ? null : placesIn(list.current!);
    setOrder(to);
  };
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was) return;
    for (const [slug, { el, top }] of placesIn(list.current!)) {
      const y = Math.max(-FAR, Math.min(FAR, was.get(slug)!.top - top));
      if (y)
        el.animate?.([{ translate: `0 ${y}px` }, { translate: "0 0" }], {
          duration: 620,
          easing: "cubic-bezier(0.4, 0, 0.15, 1)",
        });
    }
  }, [order]);

  return (
    <div ref={list} className="all">
      <Choice
        label="Sort by"
        shown
        name="order"
        options={ORDERS.map((o, key) => ({ key, text: o.name }))}
        on={order}
        onPick={sort}
      />
      {ORDERS[order].groups.map((g) => (
        <section key={g.works[0].slug} data-size={g.size}>
          {g.title && <h2>{g.title}</h2>}
          {g.note && <p className="all-note">{g.note}</p>}
          <ul>
            {g.works.map((w) => (
              <li key={w.slug} data-slug={w.slug}>
                <Lane work={w} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
