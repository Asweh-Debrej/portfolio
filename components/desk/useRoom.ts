"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Panes } from "@/lib/workspace/panes";
import { isWide } from "@/lib/workspace/wide";

interface Item {
  el: HTMLElement;
  /** The visible parts, in page coordinates. */
  box: { l: number; t: number; r: number; b: number };
}

/** What a visitor sees of one piece of the desk. A drawing's empty margins do not count. */
function boxOf(el: HTMLElement): Item["box"] | null {
  const parts = el.matches(".cell")
    ? el.querySelectorAll(".plate, .toy > svg > :not(defs, mask, [data-loose]), .toy > :not(svg)")
    : [el];
  const rects = [...parts].map((p) => p.getBoundingClientRect()).filter((r) => r.width && r.height);
  if (!rects.length) return null;
  return {
    l: Math.min(...rects.map((r) => r.left)),
    t: Math.min(...rects.map((r) => r.top)) + window.scrollY,
    r: Math.max(...rects.map((r) => r.right)),
    b: Math.max(...rects.map((r) => r.bottom)) + window.scrollY,
  };
}

/**
 * The desk makes room for an open window: whatever the window would cover steps
 * aside, and comes back when there is space again. Trucks that have driven on
 * are `data-loose` and do not count.
 */
export function useRoom(root: RefObject<HTMLElement | null>, panes: Panes) {
  const items = useRef<Item[] | null>(null);

  useEffect(() => {
    const desk = root.current!;

    const measure = () => {
      desk.dataset.measuring = "";
      items.current = [...desk.querySelectorAll<HTMLElement>("[data-room]")].flatMap((el) => {
        const box = boxOf(el);
        return box ? [{ el, box }] : [];
      });
      // Two steps, so that nothing animates back from the pose it was measured in.
      desk.dataset.still = "";
      delete desk.dataset.measuring;
      void desk.offsetWidth;
      delete desk.dataset.still;
    };

    const update = () => {
      const open = isWide()
        ? [...desk.querySelectorAll<HTMLElement>(".pane:not([hidden])")].map((p) => ({
            l: p.offsetLeft,
            t: p.offsetTop,
            r: p.offsetLeft + p.offsetWidth,
            b: p.offsetTop + p.offsetHeight,
          }))
        : [];
      // A page that arrives with a window has tucked things away before anything was measured.
      if (!items.current && (open.length || desk.querySelector("[data-tucked]"))) measure();
      for (const { el, box } of items.current ?? []) {
        const y = window.scrollY;
        const hidden = open.some(
          (w) => box.l < w.r && box.r > w.l && box.t - y < w.b && box.b - y > w.t,
        );
        if (hidden !== (el.dataset.tucked !== undefined)) {
          if (hidden) el.dataset.tucked = "";
          else delete el.dataset.tucked;
        }
      }
    };

    let raf = 0;
    const later = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    const onResize = () => {
      items.current = null;
      later();
    };
    update();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", onResize);
    desk.addEventListener("desk:move", later);
    void document.fonts?.ready.then(onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", onResize);
      desk.removeEventListener("desk:move", later);
    };
  }, [root, panes]);
}
