"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Pose } from "@/lib/instruments/arm";

const JOINTS = ["a1", "a2"] as const;

interface ArmMotion {
  /** Swing to a pose. `stiff` tracks a finger; the default carries weight. */
  to: (pose: Pose, stiff?: boolean) => void;
  current: () => Pose;
}

/**
 * A spring on each joint. Interpolating the joints rather than the tip is what
 * makes the tip travel in arcs, the way a real two-link arm moves. A new target
 * can arrive at any time: velocity carries over, so nothing jumps.
 */
export function useArmSpring(initial: () => Pose, draw: (pose: Pose) => void): ArmMotion {
  const [start] = useState(initial);
  const q = useRef(start);
  const v = useRef<Pose>({ a1: 0, a2: 0 });
  const goal = useRef(start);
  const stiffness = useRef(70);
  const raf = useRef(0);
  const last = useRef(0);
  const latest = useRef(draw);
  useEffect(() => {
    latest.current = draw;
  });

  const tick = useCallback((now: number) => {
    // Long frames are split so a slow device loses smoothness, not stability.
    let dt = Math.min(0.064, Math.max(0, (now - last.current) / 1000));
    last.current = now;
    const pose = { ...q.current };
    const k = stiffness.current;
    const damping = 2 * Math.sqrt(k) * 0.82;
    while (dt > 0) {
      const h = Math.min(dt, 0.008);
      for (const j of JOINTS) {
        v.current[j] += (k * (goal.current[j] - pose[j]) - damping * v.current[j]) * h;
        pose[j] += v.current[j] * h;
      }
      dt -= h;
    }
    const atRest = JOINTS.every(
      (j) => Math.abs(goal.current[j] - pose[j]) < 4e-4 && Math.abs(v.current[j]) < 4e-3,
    );
    q.current = atRest ? goal.current : pose;
    if (atRest) v.current = { a1: 0, a2: 0 };
    raf.current = atRest ? 0 : requestAnimationFrame(tick);
    latest.current(q.current);
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return useMemo(
    () => ({
      current: () => q.current,
      to: (pose, stiff = false) => {
        goal.current = pose;
        stiffness.current = stiff ? 900 : 70;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          cancelAnimationFrame(raf.current);
          raf.current = 0;
          q.current = pose;
          v.current = { a1: 0, a2: 0 };
          latest.current(pose);
        } else if (raf.current === 0) {
          last.current = performance.now();
          raf.current = requestAnimationFrame(tick);
        }
      },
    }),
    [tick],
  );
}
