"use client";

import { useEffect, useMemo, useRef } from "react";
import { isStill, n, Truck } from "@/components/toys/kit";
import { type Road, road } from "@/lib/toys/road";

/** The way it drives. It waits at the end of it without scripts. */
type Props = Pick<Road, "from" | "stretches"> & { color?: string };

/** Strokes between two measurements of the way. */
const STEP = 0.5;
/** How much scrolling a piece takes that leads nowhere further down, next to one that does. */
const ASIDE = 0.35;
/** Milliseconds in which it makes up two thirds of what it is behind. */
const LAG = 110;

/** What carries the road along: a window that scrolls by itself, or the page. */
const scrollerOf = (el: Element) => {
  const own = el.closest(".pane-scroll");
  return own && getComputedStyle(own).overflowY !== "visible" ? own : null;
};

const pose = ({ x, y, angle }: ReturnType<Road["at"]>) =>
  `translate(${n(x)} ${n(y)}) rotate(${n(angle)})`;

/** What it takes to get as far as every step of the way. */
function survey(way: Road) {
  let sum = 0;
  let lowest = way.from.y;
  return Array.from({ length: Math.floor(way.length / STEP) + 1 }, (_, i) => {
    const down = Math.max(0, way.at(i * STEP).y - lowest);
    lowest += down;
    sum += i && down + ASIDE * (STEP - Math.min(STEP, down));
    return sum;
  });
}

/**
 * The visitor's own truck. It follows the road as far as the page is scrolled, and
 * parks at the end of both. It has the colour of the desk, because the visitor
 * picks that one too.
 */
export function Rider({ from, stretches, color = "var(--on)" }: Props) {
  const truck = useRef<SVGGElement>(null);
  // Worked out by hand. Asking the browser for a point of a line this long takes far longer.
  const way = useMemo(() => road(from, stretches), [from, stretches]);

  useEffect(() => {
    if (isStill()) return;
    const drawing = truck.current!.ownerSVGElement!;
    const own = scrollerOf(drawing);
    const page = own ?? document.documentElement;
    const effort = survey(way);
    const end = way.at(way.length);
    let at = 0;
    let to = 0;
    let raf = 0;
    let before = 0;

    /** As far along as the middle of the screen is down the page. */
    const aim = () => {
      const box = drawing.getBoundingClientRect();
      if (!box.width) return false;
      const unit = box.width / drawing.viewBox.baseVal.width;
      const above = own?.getBoundingClientRect().top ?? 0;
      const middle = (above + page.clientHeight / 2 - box.top) / unit;
      const left = page.scrollHeight - page.clientHeight - page.scrollTop;
      const first = way.from.y;
      const k = (middle - first) / (Math.min(end.y, middle + left / unit) - first);
      const goal = Math.min(1, Math.max(0, k)) * effort[effort.length - 1];
      const i = effort.findIndex((e) => e >= goal);
      const [a, b] = [effort[i - 1] ?? 0, effort[i]];
      to = k >= 1 ? way.length : STEP * (i - (b > a ? (b - goal) / (b - a) : 0));
      return true;
    };
    const draw = () => truck.current?.setAttribute("transform", pose(way.at(at)));
    const tick = (now: number) => {
      at += (to - at) * (1 - Math.exp(-Math.min(64, now - before) / LAG));
      before = now;
      const isThere = Math.abs(to - at) < 0.01;
      if (isThere) at = to;
      draw();
      raf = isThere ? 0 : requestAnimationFrame(tick);
    };
    const follow = () => {
      if (!aim() || raf) return;
      before = performance.now();
      raf = requestAnimationFrame(tick);
    };
    // It is where it belongs when the page arrives, and drives from then on.
    if (aim()) {
      at = to;
      draw();
    }
    const scrolls = own ?? window;
    scrolls.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(raf);
      scrolls.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [way]);

  return (
    <g ref={truck} transform={pose(way.at(way.length))} stroke="none">
      <Truck color={color} />
    </g>
  );
}
