"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useLayoutEffect,
  useRef,
} from "react";
import type { Desk } from "@/components/desk/useDesk";
import { isStill } from "@/components/toys/kit";
import { clamp, type PaneState, type Rect } from "@/lib/workspace/panes";
import { getPlace } from "@/lib/workspace/places";
import { isWide } from "@/lib/workspace/wide";
import { measure } from "@/lib/workspace/title";
import { inkOn, isBlack, tintOf, truckColor } from "@/lib/work-colors";
import { Body } from "./Body";

const STEP = 32;

/** The area a pane may use: the window without the floor. */
const viewOf = () => ({
  w: window.innerWidth,
  h: window.innerHeight - (document.querySelector<HTMLElement>(".floor")?.offsetHeight ?? 0),
});

interface Props {
  state: PaneState;
  desk: Desk;
  /** Its number among the panes placed the same way. */
  slot: number;
  /** How many share the desk side by side. */
  of: number;
}

/**
 * A window. Its strip is a piece of the road: the markings lie still while the
 * window drives over them. Every way of moving it has a key and a button too.
 */
export function Pane({ state, desk, slot, of }: Props) {
  const { id, mode, rect, folded, z } = state;
  const { name, color, stage } = getPlace(id)!;
  const el = useRef<HTMLElement>(null);
  const held = useRef<{ x: number; y: number; from: Rect; kind: "move" | "size"; to: Rect } | null>(
    null,
  );

  // Grows out of the plate or the truck it was opened from.
  const { takeOrigin } = desk;
  useLayoutEffect(() => {
    if (folded) return;
    const from = takeOrigin(id);
    const box = el.current!.getBoundingClientRect();
    if (!from || isStill() || !isWide()) return;
    const dx = from.left + from.width / 2 - box.left - box.width / 2;
    const dy = from.top + from.height / 2 - box.top - box.height / 2;
    el.current!.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(0.1)` }, { transform: "none" }],
      { duration: 380, easing: "cubic-bezier(.2,.85,.25,1)" },
    );
  }, [folded, id, takeOrigin]);

  // The markings on the strip belong to the desk, so they are shifted against the window.
  useLayoutEffect(() => {
    el.current!.style.setProperty("--road", `${-el.current!.offsetLeft}px`);
  });

  const boxNow = (): Rect => {
    const p = el.current!;
    return { x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight };
  };
  const paint = (r: Rect) => {
    const { style } = el.current!;
    style.left = `${r.x}px`;
    style.top = `${r.y}px`;
    style.width = `${r.w}px`;
    style.height = `${r.h}px`;
    style.setProperty("--road", `${-r.x}px`);
    el.current!.dispatchEvent(new CustomEvent("desk:move", { bubbles: true }));
  };

  const grab = (kind: "move" | "size") => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("[data-control]") || !isWide()) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const from = boxNow();
    held.current = { x: e.clientX, y: e.clientY, from, kind, to: from };
  };
  const drag = (e: PointerEvent) => {
    const h = held.current;
    if (!h) return;
    const [dx, dy] = [e.clientX - h.x, e.clientY - h.y];
    if (h.to === h.from && Math.hypot(dx, dy) < 4) return;
    el.current!.dataset.held = "";
    h.to = clamp(
      h.kind === "move"
        ? { ...h.from, x: h.from.x + dx, y: h.from.y + dy }
        : { ...h.from, w: h.from.w + dx, h: h.from.h + dy },
      viewOf(),
    );
    paint(h.to);
  };
  const drop = () => {
    const h = held.current;
    held.current = null;
    delete el.current!.dataset.held;
    if (h && h.to !== h.from) desk.place(id, h.to);
  };

  /** Arrow keys move the window, with Shift they change its size. */
  const nudge = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (!step || !isWide()) return;
    e.preventDefault();
    const [dx, dy] = step.map((v) => v * STEP);
    const box = boxNow();
    desk.place(
      id,
      clamp(
        e.shiftKey
          ? { ...box, w: box.w + dx, h: box.h + dy }
          : { ...box, x: box.x + dx, y: box.y + dy },
        viewOf(),
      ),
    );
  };

  const free = mode === "free" && rect;
  const title = measure(name);
  const style = {
    zIndex: z,
    ...(color && {
      "--pane": color,
      "--pane-ink": inkOn(color),
      "--truck": truckColor(color),
      "--tint": `${tintOf(color)}%`,
    }),
    "--line": title.line.toFixed(2),
    "--word": title.word.toFixed(2),
    "--words": title.words,
    // A line of text is set looser than a title, for which the widths are known.
    ...(stage && { "--stage": `${(1.12 * measure(stage).line).toFixed(2)}rem` }),
    "--slot": Math.max(0, slot),
    "--of": of,
    ...(free && { left: rect.x, top: rect.y, width: rect.w, height: rect.h }),
  } as CSSProperties;

  return (
    <section
      ref={el}
      className="pane"
      data-id={id}
      data-mode={mode}
      data-paper={!color ? "plain" : isBlack(color) ? "black" : undefined}
      data-front={desk.front === id || undefined}
      data-long={title.long || undefined}
      hidden={folded}
      style={style}
      aria-labelledby={`title-${id}`}
      onPointerDownCapture={() => desk.focus(id)}
      onFocusCapture={() => desk.focus(id)}
    >
      <div
        className="strip"
        onPointerDown={grab("move")}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
        onDoubleClick={() => desk.fill(id)}
      >
        <button
          type="button"
          className="grip"
          onKeyDown={nudge}
          aria-label={`Move ${name}. Arrow keys move it, with Shift they resize it`}
        >
          <svg viewBox="-.74 -.34 1.48 .68" aria-hidden="true">
            <rect x="-.66" y="-.28" width=".9" height=".56" rx=".12" />
            <rect x=".31" y="-.28" width=".35" height=".56" rx=".13" />
          </svg>
        </button>
        {/* Written on the road. The line under the first thing in the window says it in full. */}
        {stage && (
          <span className="stage" aria-hidden="true">
            {stage}
          </span>
        )}
        <button
          type="button"
          data-control
          onClick={() => desk.fill(id)}
          aria-label={mode === "fill" ? `Make ${name} smaller` : `Fill the screen with ${name}`}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={mode === "fill" ? "M4 10h12" : "M4 10h12M10 4v12"} />
          </svg>
        </button>
        <button
          type="button"
          data-control
          onClick={() => desk.close(id)}
          aria-label={`Close ${name}`}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
          </svg>
        </button>
      </div>
      <div className="pane-scroll">
        <Body id={id} level={desk.entry === id ? 1 : 2} />
      </div>
      <span
        className="corner"
        aria-hidden="true"
        onPointerDown={grab("size")}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
    </section>
  );
}
