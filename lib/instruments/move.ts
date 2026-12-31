/**
 * One move of the robotic arm, planned the way the page behind
 * /projects/robotic-arm-control/ plans it: the whole move is worked out before
 * anything turns, as a pair of joint angles for every 50 milliseconds.
 */

import {
  forward,
  innerRadius,
  J1_MAX,
  J1_MIN,
  J2_MAX,
  LINK_1_MM,
  LINK_2_MM,
  nearestPose,
  type Point,
  type Pose,
  REACH_MM,
} from "./arm";

/** `line` keeps the tip on a straight line. `joints` turns both joints evenly. */
export type Mode = "line" | "joints";
/** The sign of joint 2, which decides where the elbow goes. */
export type Side = 1 | -1;

export interface Move {
  mode: Mode;
  side: Side;
  from: Pose;
  to: Point;
}

export const SAMPLE_MS = 50;
/** The base joint stands this high above the floor. Only the drawing needs it. */
export const BASE_MM = 34;
const LOWEST = -BASE_MM + 14;

export const tipOf = (pose: Pose) => forward(pose, LINK_1_MM, LINK_2_MM).tip;
export const elbowOf = (pose: Pose) => forward(pose, LINK_1_MM, LINK_2_MM).elbow;
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const between = (a: number, b: number, k: number) => a + (b - a) * k;

const reach = (p: Point, side: Side) => nearestPose(p, LINK_1_MM, LINK_2_MM, side);

/** From one side of the arm to the other, close enough to the middle to make it fold. */
export const START: Move & { done: boolean } = {
  mode: "line",
  side: 1,
  from: reach({ x: 132, y: 96 }, 1),
  to: { x: -132, y: 96 },
  done: false,
};

/** The place closest to `p` that the tip can get to with the elbow on `side`. */
export const within = (p: Point, side: Side): Point =>
  tipOf(reach({ x: p.x, y: Math.max(LOWEST, p.y) }, side));

export interface Plan {
  poses: Pose[];
  ms: number;
  /** False when the straight line leaves the area the arm can reach. Nothing is sent then. */
  possible: boolean;
  /** The elbow changes sides on the way. That can only be done joint by joint. */
  flips: boolean;
}

export function plan({ mode, side, from, to }: Move): Plan {
  const start = tipOf(from);
  const goal = reach(to, side);
  const end = tipOf(goal);
  const turn = Math.max(Math.abs(goal.a1 - from.a1), Math.abs(goal.a2 - from.a2));
  // Two seconds for a move across, less for a short one.
  const steps = Math.round((500 + Math.max(apart(start, end) * 5.5, turn * 420)) / SAMPLE_MS);
  const flips = from.a2 * side < -1e-6;
  let possible = true;
  const poses = Array.from({ length: steps + 1 }, (_, i): Pose => {
    const k = i / steps;
    if (mode === "joints" || flips)
      return { a1: between(from.a1, goal.a1, k), a2: between(from.a2, goal.a2, k) };
    const p = { x: between(start.x, end.x, k), y: between(start.y, end.y, k) };
    const pose = reach(p, side);
    if (apart(tipOf(pose), p) > 0.5) possible = false;
    return pose;
  });
  return { poses, ms: steps * SAMPLE_MS, possible, flips };
}

/** Where the joints are at `k`, from 0 to 1 of the move. */
export function poseAt({ poses }: Plan, k: number): Pose {
  const at = Math.min(1, Math.max(0, k)) * (poses.length - 1);
  const i = Math.min(poses.length - 2, Math.floor(at));
  const [a, b] = [poses[i], poses[i + 1]];
  return { a1: between(a.a1, b.a1, at - i), a2: between(a.a2, b.a2, at - i) };
}

/**
 * Everything the tip can reach with the elbow on `side`, as an SVG path with y
 * pointing down. Four arcs, because every edge is one joint at its limit while
 * the other one turns.
 */
export function area(side: Side): string {
  const at = (r: number, angle: number) =>
    `${(side * r * Math.cos(angle)).toFixed(2)} ${(-r * Math.sin(angle)).toFixed(2)}`;
  const inner = innerRadius(LINK_1_MM, LINK_2_MM);
  const lean = Math.atan2(LINK_2_MM * Math.sin(J2_MAX), LINK_1_MM + LINK_2_MM * Math.cos(J2_MAX));
  const out = side === 1 ? 0 : 1;
  const back = 1 - out;
  return [
    `M${at(REACH_MM, J1_MIN)}`,
    `A${REACH_MM} ${REACH_MM} 0 1 ${out} ${at(REACH_MM, J1_MAX)}`,
    `A${LINK_2_MM} ${LINK_2_MM} 0 0 ${out} ${at(inner, J1_MAX + lean)}`,
    `A${inner.toFixed(2)} ${inner.toFixed(2)} 0 1 ${back} ${at(inner, J1_MIN + lean)}`,
    `A${LINK_2_MM} ${LINK_2_MM} 0 0 ${back} ${at(REACH_MM, J1_MIN)}Z`,
  ].join("");
}
