/**
 * Planar two-link arm.
 *
 * Ported from the lab tool behind /projects/robotic-arm-control/ (`mathLib.ts`
 * and `armConfig.ts`), with the real link lengths and joint limits. Two changes
 * for this site: angles stay signed instead of being wrapped to 0..360, and an
 * unreachable target is pulled back to the nearest reachable pose instead of
 * throwing, because here the target is a visitor's finger.
 *
 * Coordinates are y-up with the base joint at the origin. Angles are radians.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Pose {
  /** Joint 1, measured from the positive x axis. */
  a1: number;
  /** Joint 2, measured from the direction of link 1. */
  a2: number;
}

export const LINK_1_MM = 103;
export const LINK_2_MM = 73;
export const REACH_MM = LINK_1_MM + LINK_2_MM;

const rad = (deg: number) => (deg * Math.PI) / 180;
export const toDegrees = (r: number) => (r * 180) / Math.PI;

/** Joint 1 turns 200 degrees, starting 10 degrees below the horizontal. */
export const J1_MIN = rad(-10);
export const J1_MAX = rad(190);
/** Joint 2 turns 240 degrees, symmetric about a straight arm. */
export const J2_MIN = rad(-120);
export const J2_MAX = rad(120);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Keep joint 1 on the branch its limits live on: (-100, 260] degrees. */
function wrapJ1(a: number): number {
  let r = a;
  while (r <= rad(-100)) r += 2 * Math.PI;
  while (r > rad(260)) r -= 2 * Math.PI;
  return r;
}

/** Closest the tip can get to the base, set by the limit of joint 2. */
export function innerRadius(l1: number, l2: number): number {
  return Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(J2_MAX));
}

export function forward(pose: Pose, l1: number, l2: number): { elbow: Point; tip: Point } {
  const elbow = { x: l1 * Math.cos(pose.a1), y: l1 * Math.sin(pose.a1) };
  return {
    elbow,
    tip: {
      x: elbow.x + l2 * Math.cos(pose.a1 + pose.a2),
      y: elbow.y + l2 * Math.sin(pose.a1 + pose.a2),
    },
  };
}

export interface Solution {
  pose: Pose;
  /** False when the target had to be pulled back to something reachable. */
  reached: boolean;
}

/** The pose closest to `target` with joint 2 turned to one side. Exact when the target is in reach. */
export function nearestPose(target: Point, l1: number, l2: number, sign: 1 | -1): Pose {
  const d = clamp(Math.hypot(target.x, target.y), innerRadius(l1, l2), l1 + l2);
  const cos = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const a2 = sign * Math.acos(cos);
  const a1 = Math.atan2(target.y, target.x) - Math.atan2(l2 * Math.sin(a2), l1 + l2 * Math.cos(a2));
  return {
    a1: clamp(wrapJ1(a1), J1_MIN, J1_MAX),
    a2: clamp(a2, J2_MIN, J2_MAX),
  };
}

/**
 * Inverse kinematics. Both elbow solutions are clamped to the joint limits and
 * the one that lands closest to the target wins. On a tie the elbow stays on
 * the side it was on, so the arm never flips over by itself.
 */
export function solve(target: Point, l1: number, l2: number, previous?: Pose): Solution {
  const prefer: 1 | -1 = previous && previous.a2 < 0 ? -1 : 1;
  const miss = (pose: Pose) => {
    const { tip } = forward(pose, l1, l2);
    return Math.hypot(tip.x - target.x, tip.y - target.y);
  };
  const kept = nearestPose(target, l1, l2, prefer);
  const other = nearestPose(target, l1, l2, prefer === 1 ? -1 : 1);
  const slack = (l1 + l2) * 1e-3;
  const pose = miss(kept) <= miss(other) + slack ? kept : other;
  return { pose, reached: miss(pose) <= slack };
}
