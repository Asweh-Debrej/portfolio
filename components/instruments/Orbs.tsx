"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { tween } from "@/components/toys/kit";
import { FIRST_MIND, link, linked, place } from "@/lib/instruments/mind";
import { remember } from "@/lib/store/instrumentStore";
import { inkOn } from "@/lib/work-colors";
import { useFirstSight } from "./useFirstSight";

const useMind = remember("ideas", FIRST_MIND);
const { get: mind, set: save } = useMind;
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
/** The one that shows how it is done. */
const SHOWN = 3;
const inside = (v: number) => Math.max(0, Math.min(1, v));

/** Five ideas on a flat stage. Hold one against another and a line stays between them. */
export function Orbs() {
  const { nodes, links } = useMind();
  const [held, setHeld] = useState<number | null>(null);
  /** It moves by itself, to show how it is done. */
  const [shows, setShows] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef({ x: 0, y: 0, moved: false });
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  /** The stage without the half orb at its edges, and the size of an orb, in pixels. */
  const measure = () => {
    const orb = stage.current!.querySelector("button")!.offsetWidth;
    return { orb, w: stage.current!.clientWidth - orb, h: stage.current!.clientHeight - orb };
  };
  /** Moves one, and connects it to whatever it touches there. */
  const move = (i: number, x: number, y: number) => {
    const { orb, w, h } = measure();
    let next = place(mind(), i, inside(x), inside(y));
    const me = next.nodes[i];
    next.nodes.forEach((n, k) => {
      if (k !== i && Math.hypot((n.x - me.x) * w, (n.y - me.y) * h) < orb) next = link(next, i, k);
    });
    save(next);
  };
  /** Nothing is left lying on top of something else. */
  const settle = (i: number) => {
    const { orb, w, h } = measure();
    const me = mind().nodes[i];
    const under = mind().nodes.find(
      (n, k) => k !== i && Math.hypot((n.x - me.x) * w, (n.y - me.y) * h) < orb * 1.15,
    );
    if (!under) return;
    const [dx, dy] = [(me.x - under.x) * w || 1, (me.y - under.y) * h];
    const by = (orb * 1.5) / Math.hypot(dx, dy);
    let to = { x: inside(under.x + (dx * by) / w), y: inside(under.y + (dy * by) / h) };
    // Against an edge there is only the other side left.
    if (Math.hypot((to.x - under.x) * w, (to.y - under.y) * h) < orb * 1.1) {
      to = { x: inside(under.x - (dx * by) / w), y: inside(under.y - (dy * by) / h) };
    }
    glide(i, to);
  };
  const glide = (i: number, to: { x: number; y: number }, done?: () => void, ms = 260) => {
    stop.current();
    const from = mind().nodes[i];
    stop.current = tween(
      ms,
      (k) => move(i, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k),
      done,
    );
  };

  // One of them shows how it is done, if nobody has connected anything yet.
  useFirstSight(stage, () => {
    if (mind().links.length > FIRST_MIND.links.length) return;
    const [headsets, demo] = [mind().nodes[2], mind().nodes[SHOWN]];
    setShows(true);
    glide(
      SHOWN,
      { x: headsets.x + 0.06, y: headsets.y + 0.12 },
      () => glide(SHOWN, demo, () => setShows(false), 420),
      620,
    );
  });
  /** Somebody takes over. */
  const take = () => {
    stop.current();
    setShows(false);
  };

  /** The button goes away with what it undoes, so the focus goes back to the ideas. */
  const again = () => {
    take();
    useMind.reset();
    stage.current!.querySelector("button")!.focus();
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    if (e.button) return;
    take();
    e.currentTarget.setPointerCapture(e.pointerId);
    const { w, h } = measure();
    grab.current = { x: e.clientX - nodes[i].x * w, y: e.clientY - nodes[i].y * h, moved: false };
    setHeld(i);
  };
  const onMove = (e: PointerEvent, i: number) => {
    if (held !== i || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { w, h } = measure();
    move(i, (e.clientX - grab.current.x) / w, (e.clientY - grab.current.y) / h);
  };
  const onUp = (i: number) => {
    if (held !== i) return;
    setHeld(null);
    settle(i);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const way = KEYS[e.key];
    if (!way) return;
    e.preventDefault();
    take();
    const by = e.shiftKey ? 0.01 : 0.04;
    move(i, nodes[i].x + way[0] * by, nodes[i].y + way[1] * by);
  };

  return (
    <figure className="instrument orbs">
      <h2>Connect two ideas</h2>
      <div ref={stage} className="orbs-stage">
        <svg aria-hidden="true">
          {links.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={`${nodes[a].x * 100}%`}
              y1={`${nodes[a].y * 100}%`}
              x2={`${nodes[b].x * 100}%`}
              y2={`${nodes[b].y * 100}%`}
            />
          ))}
        </svg>
        {nodes.map((n, i) => {
          const to = nodes
            .filter((_, k) => k !== i && linked({ nodes, links }, i, k))
            .map((o) => o.name);
          return (
            <button
              key={n.name}
              type="button"
              data-held={held === i || (shows && i === SHOWN) || undefined}
              style={
                { "--x": n.x, "--y": n.y, "--c": n.color, "--ci": inkOn(n.color) } as CSSProperties
              }
              aria-label={`${n.name}, ${to.length ? `connected to ${to.join(", ")}` : "not connected"}`}
              onPointerDown={(e) => onDown(e, i)}
              onPointerMove={(e) => onMove(e, i)}
              onPointerUp={() => onUp(i)}
              onPointerCancel={() => onUp(i)}
              onKeyDown={(e) => onKey(e, i)}
              onBlur={() => held === null && settle(i)}
            >
              {n.name}
            </button>
          );
        })}
      </div>
      <figcaption>
        A flat version of the demo. In HoloLens, the ideas float around you and can be moved with
        your hands.{" "}
        {links.length > FIRST_MIND.links.length && (
          <button type="button" className="as-link" onClick={again}>
            Start over
          </button>
        )}
      </figcaption>
    </figure>
  );
}
