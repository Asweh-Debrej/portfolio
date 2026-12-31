"use client";

import dynamic from "next/dynamic";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { opensHere } from "@/components/evidence/opensHere";
import { ShotImage, sizeOf } from "@/components/evidence/ShotImage";
import { inOut, isStill, tween } from "@/components/toys/kit";
import { between, firstLamp, inside, lit, type Spot, STATUE } from "@/lib/instruments/light";
import { useFirstSight } from "./useFirstSight";

const Viewer = dynamic(() => import("@/components/evidence/Viewer").then((m) => m.Viewer), {
  ssr: false,
});

const HALL = "lakshana-hall";
const ALT =
  "The hall of the house. A statue of a kneeling woman stands under a chandelier, with a door on either side and two lamps on the walls.";
/** How fast the light catches up with the hand that holds it, in milliseconds. */
const LAG = 55;
/** One press of an arrow key, in shares of the width of the stage. */
const STEP = 0.06;
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** The dark hall of the game, and a light that follows the pointer, a finger or the arrow keys. */
export function Flashlight() {
  const stage = useRef<HTMLDivElement>(null);
  const at = useRef<Spot>(STATUE);
  const target = useRef<Spot>(STATUE);
  const raf = useRef(0);
  const stopShow = useRef(() => {});
  const [thing, setThing] = useState("The statue");
  const [across, setAcross] = useState(50);
  const [open, setOpen] = useState(false);

  const box = () => ({ w: stage.current!.clientWidth, h: stage.current!.clientHeight });
  const put = (spot: Spot) => {
    at.current = spot;
    stage.current!.style.setProperty("--x", `${spot.x * 100}%`);
    stage.current!.style.setProperty("--y", `${spot.y * 100}%`);
  };
  const full = () => stage.current?.style.removeProperty("--on");

  const follow = (to: Spot) => {
    stopShow.current();
    full();
    target.current = inside(to);
    setThing(lit(target.current, box(), sizeOf(HALL)));
    setAcross(Math.round(target.current.x * 100));
    if (isStill()) return put(target.current);
    if (raf.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const next = between(at.current, target.current, 1 - Math.exp(-(now - last) / LAG));
      last = now;
      const there = Math.hypot(next.x - target.current.x, next.y - target.current.y) < 0.0008;
      put(there ? target.current : next);
      raf.current = there ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useFirstSight(stage, () => {
    if (at.current !== STATUE) return;
    const lamp = firstLamp(box(), sizeOf(HALL));
    stopShow.current = tween(
      1700,
      (k, raw) => {
        stage.current!.style.setProperty("--on", `${Math.min(1, raw * 6)}`);
        put(between(lamp, STATUE, k));
      },
      full,
      inOut,
    );
  });
  useEffect(
    () => () => {
      stopShow.current();
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  const point = (e: PointerEvent) => {
    const { left, top, width, height } = stage.current!.getBoundingClientRect();
    follow({ x: (e.clientX - left) / width, y: (e.clientY - top) / height });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const way = KEYS[e.key];
    if (!way) return;
    e.preventDefault();
    const { w, h } = box();
    const { x, y } = target.current;
    follow({ x: x + way[0] * STEP, y: y + (way[1] * STEP * w) / h });
  };

  return (
    <figure className="instrument flashlight">
      <div ref={stage} className="flashlight-stage">
        <div className="flashlight-lit">
          <ShotImage name={HALL} alt={ALT} sizes="(min-aspect-ratio: 1/1) 60vw, 140vw" />
        </div>
        <div
          className="flashlight-hand"
          role="slider"
          tabIndex={0}
          aria-label="Flashlight, moved with the arrow keys"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={across}
          aria-valuetext={thing}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }}
          onPointerMove={point}
          onKeyDown={onKeyDown}
        >
          <i />
        </div>
      </div>
      <figcaption>
        A still from the game with an interactive flashlight added for this demo.{" "}
        <a
          className="whole"
          href={`/work/${HALL}.webp`}
          onClick={(e) => opensHere(e) && setOpen(true)}
        >
          See the whole screen
        </a>
      </figcaption>
      {open && <Viewer shots={[{ name: HALL, alt: ALT }]} onClose={() => setOpen(false)} />}
    </figure>
  );
}
