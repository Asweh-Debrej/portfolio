"use client";

import dynamic from "next/dynamic";
import { type FocusEvent, useEffect, useRef, useState } from "react";
import { isStill } from "@/components/toys/kit";
import { opensHere } from "./opensHere";
import { type ShotName, ShotImage } from "./ShotImage";

const Viewer = dynamic(() => import("./Viewer").then((m) => m.Viewer), { ssr: false });

export interface Screen {
  name: ShotName;
  /** One to three words under the picture. */
  tab: string;
  alt: string;
  /** What there is to see on it, for the large view. */
  text?: string;
}

const WAYS = [
  { key: "back", by: -1, says: "Earlier screens", d: "M12.5 4.5L7 10l5.5 5.5" },
  { key: "on", by: 1, says: "Further screens", d: "M7.5 4.5L13 10l-5.5 5.5" },
] as const;

/**
 * Whole screens in one row that is pushed aside: by touch, or with the two buttons at its
 * edges. Each opens large, and from there one can leaf through them.
 */
export function Screens({ shots, shape = "wide" }: { shots: Screen[]; shape?: "wide" | "phone" }) {
  const [at, setAt] = useState<number>();
  const [more, setMore] = useState({ back: false, on: false });
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = row.current!;
    const look = () => {
      const back = ul.scrollLeft > 4;
      const on = ul.scrollLeft < ul.scrollWidth - ul.clientWidth - 4;
      setMore((m) => (m.back === back && m.on === on ? m : { back, on }));
    };
    const size = new ResizeObserver(look);
    size.observe(ul);
    ul.addEventListener("scroll", look, { passive: true });
    return () => {
      size.disconnect();
      ul.removeEventListener("scroll", look);
    };
  }, []);

  /** As many whole screens as fit, and at least one. */
  const push = (by: 1 | -1) => {
    const ul = row.current!;
    const [first, second] = ul.children as HTMLCollectionOf<HTMLElement>;
    const step = second.offsetLeft - first.offsetLeft;
    ul.scrollBy({
      left: by * step * Math.max(1, Math.floor(ul.clientWidth / step)),
      behavior: isStill() ? "auto" : "smooth",
    });
  };

  /** What the keyboard reaches comes in whole. The browser is content with its edge. */
  const reach = (e: FocusEvent<HTMLAnchorElement>) => {
    if (!e.currentTarget.matches(":focus-visible")) return;
    const ul = row.current!;
    const li = e.currentTarget.parentElement!;
    const left = li.offsetLeft - (ul.firstElementChild as HTMLElement).offsetLeft;
    // After the browser has done its own scrolling, which would end this one.
    requestAnimationFrame(() => ul.scrollTo({ left, behavior: "instant" }));
  };

  return (
    <div className="screens-row">
      <ul className="screens" data-shape={shape} ref={row}>
        {shots.map((s, i) => (
          <li key={s.name}>
            <a
              href={`/work/${s.name}.webp`}
              onFocus={reach}
              onClick={(e) => opensHere(e) && setAt(i)}
            >
              <ShotImage
                name={s.name}
                alt={s.alt}
                sizes={
                  shape === "phone"
                    ? "(min-width: 600px) 250px, 54vw"
                    : "(min-width: 600px) 640px, 82vw"
                }
              />
              <span>{s.tab}</span>
            </a>
          </li>
        ))}
      </ul>
      {WAYS.map(({ key, by, says, d }) => (
        <button
          key={key}
          type="button"
          data-way={key}
          disabled={!more[key]}
          aria-label={says}
          onClick={() => push(by)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={d} />
          </svg>
        </button>
      ))}
      {at !== undefined && <Viewer shots={shots} at={at} onClose={() => setAt(undefined)} />}
    </div>
  );
}
