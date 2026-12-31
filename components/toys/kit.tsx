import type { ReactNode } from "react";

/**
 * Shared by every toy.
 *
 * One unit is `--t`, the thickness of a stroke. Letters, road, arm and floor are
 * all one stroke thick, so a toy drawn in this unit belongs to the same family
 * at any size.
 */

export interface ToyProps {
  /** Puts a few words on the name plate about what just happened. */
  say: (words: string) => void;
}

export const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Ease = (k: number) => number;
export const inOut: Ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const out: Ease = (k) => 1 - (1 - k) ** 3;
export const linear: Ease = (k) => k;

/** Runs `step(0..1)` over `ms`, then `done`. Jumps to the end under reduced motion. */
export function tween(
  ms: number,
  step: (k: number, raw: number) => void,
  done?: () => void,
  ease: Ease = inOut,
) {
  if (isStill()) {
    step(1, 1);
    done?.();
    return () => {};
  }
  let raf = 0;
  let start = 0;
  const tick = (now: number) => {
    start ||= now;
    const raw = Math.min(1, (now - start) / ms);
    step(ease(raw), raw);
    if (raw < 1) raf = requestAnimationFrame(tick);
    else done?.();
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/** A length in strokes, for inline styles. */
export const t = (v: number) => `calc(${v} * var(--t))`;

/** Rounds so the server and the browser print the same path. */
export const n = (v: number) => Math.round(v * 1000) / 1000;

interface DrawingProps {
  w: number;
  h: number;
  children: ReactNode;
  className?: string;
}

/** A drawing `w` by `h` strokes. Hidden from assistive tech: the plate says it in words. */
export function Drawing({ w, h, children, className }: DrawingProps) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={{ width: t(w), height: t(h) }}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** A truck from above, nose to the right, one stroke of road wide. */
export function Truck({ color, load = 0.88 }: { color: string; load?: number }) {
  return (
    <g fill={color}>
      <rect x={0.22 - load} y="-.28" width={load} height=".56" rx=".08" />
      <path d="M.38-.24H.5A.16.2 0 0 1 .66-.04V.04A.16.2 0 0 1 .5.24H.38A.08.08 0 0 1 .3.16V-.16A.08.08 0 0 1 .38-.24Z" />
    </g>
  );
}

/** An excavator from above, one stroke of road wide: two tracks, and a cab that turns with its arm. */
export function Digger({
  color,
  tracks,
  className,
}: {
  color: string;
  tracks: string;
  className?: string;
}) {
  return (
    <g fill={color}>
      <g fill={tracks}>
        <rect x="-.48" y="-.42" width="1" height=".24" rx=".09" />
        <rect x="-.48" y=".18" width="1" height=".24" rx=".09" />
      </g>
      <g className={className}>
        <rect x="-.4" y="-.27" width=".72" height=".54" rx=".12" />
        <rect x=".2" y="-.09" width=".86" height=".18" />
        <rect x="1" y="-.22" width=".2" height=".44" rx=".06" />
      </g>
    </g>
  );
}

/** A tick or a cross in a disc. The disc takes its colour from the place it stands in. */
export function Mark({ yes }: { yes: boolean }) {
  return (
    <svg className="mark" viewBox="0 0 1 1" aria-hidden="true" data-no={!yes || undefined}>
      <circle cx=".5" cy=".5" r=".5" />
      <path d={yes ? "M.27 .52L.44 .68L.74 .34" : "M.33 .33L.67 .67M.67 .33L.33 .67"} />
    </svg>
  );
}
