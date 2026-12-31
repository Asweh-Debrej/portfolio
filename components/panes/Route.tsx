"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Rider } from "@/components/desk/Rider";
import { cut, markings, type Road, road, type Stretch } from "@/lib/toys/road";

/** Everything here is measured in widths of the road. */
const BEND = 1.25;
/** Where the road comes in from the side, below the top. */
const COMES_IN = 1.1;
/** How far the road goes on behind the picture it leads to, and where before it the truck parks. */
const BEHIND = 1;
const PARKED = 0.8;

interface Way {
  w: number;
  h: number;
  road: Road;
  /** As far as the truck goes. */
  driven: Road;
}

/**
 * Down the right side of the first part, across below it, down the left side of the next.
 * The last crossing leads into the picture of the last part, or out of a narrow window.
 */
function survey(box: HTMLElement, lane: HTMLElement): Way {
  const all = box.getBoundingClientRect();
  const { left, width: unit } = lane.getBoundingClientRect();
  const [w, h] = [all.width / unit, all.height / unit];
  const side = (left - all.left) / unit + 0.5;
  const across = w - 2 * side - 2 * BEND;
  const place = (el: Element) => {
    const r = el.getBoundingClientRect();
    return {
      top: (r.top - all.top) / unit,
      bottom: (r.bottom - all.top) / unit,
      x: (r.left + r.width / 2 - all.left) / unit,
    };
  };
  const sections = [...box.querySelectorAll(":scope > section")];
  const parts = sections.map(place);
  const goal = side > 0 && place(sections[sections.length - 1].querySelector("picture")!);
  const stretches: Stretch[] = [side + 1 - BEND, [BEND, -90]];
  let y = COMES_IN + BEND;
  parts.slice(1).forEach(({ top }, i) => {
    const below = (parts[i].bottom + top) / 2;
    const turn = i % 2 ? -90 : 90;
    stretches.push(below - BEND - y, [BEND, turn]);
    if (i < parts.length - 2) stretches.push(across, [BEND, -turn]);
    else if (goal) {
      const far = i % 2 ? goal.x : w - goal.x;
      stretches.push(far - side - 2 * BEND, [BEND, -turn], goal.top + BEHIND - below - BEND);
    } else stretches.push(across + 2 * BEND);
    y = below + BEND;
  });
  const whole = road({ x: w + 1, y: COMES_IN, angle: 180 }, stretches);
  return {
    w,
    h,
    road: whole,
    driven: goal ? cut(whole, 0, whole.length - BEHIND - PARKED) : whole,
  };
}

/**
 * A road that leads from one part of the text to the next, with a truck on it that keeps
 * up with the reader. Only the browser knows how tall the text is, so the road is laid
 * once it is there. Without scripts there is only the text.
 */
export function Route({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLElement>(null);
  const [way, setWay] = useState<Way>();

  useEffect(() => {
    const lay = () => {
      const next = survey(box.current!, lane.current!);
      setWay((now) => (now?.road.d === next.road.d ? now : next));
    };
    const ro = new ResizeObserver(lay);
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="route">
      <i ref={lane} />
      {way && (
        <svg viewBox={`0 0 ${way.w} ${way.h}`} aria-hidden="true">
          <path d={way.road.d} />
          <path d={markings(way.road)} className="dashes" />
          <Rider {...way.driven} color="var(--pane)" />
        </svg>
      )}
      {children}
    </div>
  );
}

/** One part of the text along the road. */
export function Stop({ children }: { children: ReactNode }) {
  return <section>{children}</section>;
}
