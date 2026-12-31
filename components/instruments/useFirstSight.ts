"use client";

import { type RefObject, useEffect, useRef } from "react";
import { isStill } from "@/components/toys/kit";

/**
 * Calls `play` once, the first time `ref` is well in sight. Never under reduced
 * motion, so what is there at rest must already be complete.
 */
export function useFirstSight(ref: RefObject<HTMLElement | null>, play: () => void) {
  const latest = useRef(play);
  useEffect(() => {
    latest.current = play;
  });
  useEffect(() => {
    if (isStill()) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        latest.current();
      },
      { threshold: 0.8 },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [ref]);
}
