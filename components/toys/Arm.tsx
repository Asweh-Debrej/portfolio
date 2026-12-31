"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import {
  forward,
  LINK_1_MM,
  type Point,
  type Pose,
  REACH_MM,
  solve,
  toDegrees,
} from "@/lib/instruments/arm";
import { isWide, WIDE } from "@/lib/workspace/wide";
import { armLink } from "./armLink";
import { isStill, n, t, type ToyProps } from "./kit";
import { useArmSpring } from "./useArmSpring";

/** Full reach in strokes. The two links keep the real arm's proportion, 103 to 73. */
const REACH = 11.15;
const L1 = (REACH * LINK_1_MM) / REACH_MM;
const L2 = REACH - L1;
/** The base joint, measured from the lower right corner of the drawing. */
const BASE = { x: -1.55, y: -0.21 };
const W = 20;
const H = 13;
/** How long the hand waits above the board: the fall of a coin, and a moment to see it. */
const LANDING_MS = 800;

/** The screen is y-down, the arm's maths is y-up. */
const poseFor = (tip: Point, previous?: Pose) =>
  solve({ x: tip.x - BASE.x, y: Math.max(0.55, BASE.y - tip.y) }, L1, L2, previous).pose;

/** At rest it hangs like a parked crane, beside the coin board. */
const PARKED = poseFor({ x: -6.1, y: -3.4 });
/** On a phone it has a room of its own, with its name in one corner of it. */
const PARKED_ON_PHONE = poseFor({ x: -6.5, y: -3.3 });
/** What it does there to show itself: three places, and the milliseconds it gets for each. */
const WAVE: [Point, number][] = [
  [{ x: -5.2, y: -1.1 }, 650],
  [{ x: -10.2, y: -4.6 }, 650],
];
/** That room is this high. */
const CEILING = -8.6;
const parked = () => (typeof window === "undefined" || isWide() ? PARKED : PARKED_ON_PHONE);

const turn = (joint: number) => `rotate(${n(-toDegrees(joint))}deg)`;
/** Both poses go into the page, and the style sheet picks one until the arm moves. */
const REST = {
  "--a1": turn(PARKED.a1),
  "--a2": turn(PARKED.a2),
  "--pa1": turn(PARKED_ON_PHONE.a1),
  "--pa2": turn(PARKED_ON_PHONE.a2),
} as CSSProperties;

export function Arm(_: ToyProps) {
  const svg = useRef<SVGSVGElement>(null);
  const upper = useRef<SVGGElement>(null);
  const fore = useRef<SVGGElement>(null);
  const errand = useRef<{ goal: Point; drop: () => void } | null>(null);
  /** Leaves the board once the coin has landed. Set while the arm still holds still over it. */
  const leaving = useRef<number | undefined>(undefined);
  const leave = useRef(() => {});

  const arm = useArmSpring(parked, (pose) => {
    if (!upper.current || !fore.current) return;
    upper.current.style.transform = turn(pose.a1);
    fore.current.style.transform = turn(pose.a2);
    const job = errand.current;
    if (!job) return;
    const { tip } = forward(pose, L1, L2);
    if (Math.hypot(BASE.x + tip.x - job.goal.x, BASE.y - tip.y - job.goal.y) < 0.16) {
      errand.current = null;
      leaving.current = window.setTimeout(() => leave.current(), LANDING_MS);
      job.drop();
    }
  });

  useEffect(() => {
    const el = svg.current!;
    /** Page coordinates to strokes from the lower right corner. */
    const local = (x: number, y: number): Point => {
      const box = el.getBoundingClientRect();
      const unit = box.width / W;
      return { x: (x - box.right) / unit, y: (y - box.bottom) / unit };
    };
    const go = (p: Point) =>
      arm.to(poseFor(isWide() ? p : { x: p.x, y: Math.max(CEILING, p.y) }, arm.current()));
    const park = () => arm.to(parked());
    const isNear = (p: Point) => Math.hypot(p.x - BASE.x, p.y - BASE.y) <= REACH + 2.4;

    /** Where the mouse is. A finger leaves nothing behind to go back to. */
    let mouse: { x: number; y: number } | undefined;
    leave.current = () => {
      leaving.current = undefined;
      const p = mouse && local(mouse.x, mouse.y);
      if (p && isNear(p)) go(p);
      else park();
    };

    const follow = (e: PointerEvent) => {
      mouse = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : undefined;
      if (errand.current || leaving.current || !el.checkVisibility()) return;
      const p = local(e.clientX, e.clientY);
      if (isNear(p)) go(p);
      else park();
    };
    const onMove = (e: PointerEvent) => e.pointerType === "mouse" && follow(e);
    const onTap = (e: PointerEvent) => e.pointerType !== "mouse" && follow(e);
    const layout = window.matchMedia(WIDE);
    layout.addEventListener("change", park);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onTap, { passive: true });

    armLink.carry = (column, drop) => {
      if (isStill() || !isWide() || !el.checkVisibility()) return drop();
      const box = column.getBoundingClientRect();
      const top = local(box.left + box.width / 2, box.top);
      // The hand is half a stroke thick, so it touches the board and covers none of it.
      const goal = { x: top.x, y: top.y - 0.5 };
      window.clearTimeout(leaving.current);
      leaving.current = undefined;
      errand.current?.drop();
      errand.current = { goal, drop };
      go(goal);
    };
    return () => {
      layout.removeEventListener("change", park);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onTap);
      window.clearTimeout(leaving.current);
      delete armLink.carry;
    };
  }, [arm]);

  const wave = () => {
    const [first, second] = WAVE;
    arm.to(poseFor(first[0], arm.current()));
    window.setTimeout(() => arm.to(poseFor(second[0], arm.current())), first[1]);
    window.setTimeout(() => arm.to(parked()), first[1] + second[1]);
  };

  return (
    <div className="toy arm">
      <button
        type="button"
        className="arm-foot on-phone"
        data-play
        onClick={wave}
        aria-label="Move the arm"
      />
      <svg
        ref={svg}
        viewBox={`${-W} ${-H} ${W} ${H}`}
        style={{ width: t(W), height: t(H), ...REST }}
        aria-hidden="true"
      >
        <g transform={`translate(${BASE.x} ${BASE.y})`}>
          <g ref={upper} className="arm-upper">
            <path
              d={`M0 0H${n(L1)}`}
              stroke="var(--ink)"
              strokeWidth="1.34"
              strokeLinecap="round"
            />
            <g transform={`translate(${n(L1)} 0)`}>
              <g ref={fore} className="arm-fore">
                <path d={`M0 0H${n(L2)}`} stroke="var(--pink)" strokeLinecap="round" />
                <circle r=".25" fill="var(--field)" />
                <circle cx={n(L2)} r=".27" fill="var(--paper)" />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
