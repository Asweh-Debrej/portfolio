"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Choice } from "@/components/Choice";
import { isStill } from "@/components/toys/kit";
import { type Point, type Pose, REACH_MM, toDegrees } from "@/lib/instruments/arm";
import {
  area,
  BASE_MM,
  elbowOf,
  type Mode,
  type Plan,
  plan,
  poseAt,
  START,
  tipOf,
  within,
} from "@/lib/instruments/move";
import { useMove } from "@/lib/store/move";
import { useFirstSight } from "./useFirstSight";

/** The drawing in millimetres of the real arm, the base joint at zero and y pointing down. */
const VIEW = { left: -190, top: -186, width: 380, height: 186 + BASE_MM };
const MODES: { key: Mode; text: string }[] = [
  { key: "line", text: "Straight line" },
  { key: "joints", text: "Joint by joint" },
];
/** Lowest and highest angle on the chart, in degrees. */
const LOW = -120;
const HIGH = 190;
const KEPT_LINES = 14;

const xy = (p: Point) => `${p.x.toFixed(2)} ${(-p.y).toFixed(2)}`;
const percent = (v: number) => `${(v * 100).toFixed(2)}%`;
const height = (radians: number) => (HIGH - toDegrees(radians)) / (HIGH - LOW);

/** The way of the tip between two moments of a move. */
function way(p: Plan, from: number, to: number) {
  const last = p.poses.length - 1;
  const inside = p.poses.filter((_, i) => i > from * last && i < to * last);
  return `M${[poseAt(p, from), ...inside, poseAt(p, to)].map((q) => xy(tipOf(q))).join("L")}`;
}
/** One joint over the time of the move. */
const curve = (p: Plan, joint: keyof Pose) =>
  `M${p.poses.map((q, i) => `${((i / (p.poses.length - 1)) * 100).toFixed(2)} ${(height(q[joint]) * 100).toFixed(2)}`).join("L")}`;

const change = useMove.set;

/**
 * The two-link arm with its real lengths and limits. A target is dragged, and the
 * plan for both motors bends along with it before anything has moved.
 */
export function ArmBench() {
  const move = useMove();
  const [aim, setAim] = useState<Point | null>(null);
  const [run, setRun] = useState<number | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const pause = useRef(0);
  const held = useRef(false);

  const target = aim ?? move.to;
  const now = useMemo(() => plan({ ...move, to: target }), [move, target]);
  const k = run ?? (move.done && !aim ? 1 : 0);
  const pose = poseAt(now, k);
  const tip = tipOf(pose);

  /** Starts a new move from wherever the arm is. The line it has drawn so far stays. */
  const begin = (part: Partial<typeof START>) => {
    cancelAnimationFrame(raf.current);
    if (k > 0) setLines((l) => [...l, way(now, 0, k)].slice(-KEPT_LINES));
    setRun(null);
    change({ from: pose, done: false, ...part });
  };

  const send = useCallback(() => {
    const p = plan(useMove.get());
    if (!p.possible) return;
    const finish = () => {
      setRun(null);
      change({ done: true });
    };
    if (isStill()) return finish();
    let start = 0;
    const tick = (time: number) => {
      start ||= time;
      const at = (time - start) / p.ms;
      if (at >= 1) return finish();
      setRun(at);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const drop = () => {
    window.clearTimeout(pause.current);
    if (!aim) return;
    change({ to: aim });
    setAim(null);
    send();
  };
  const drag = (p: Point) => {
    if (!aim) begin({});
    setAim(within(p, move.side));
  };

  const place = (e: PointerEvent): Point => {
    const box = stage.current!.getBoundingClientRect();
    const unit = box.width / VIEW.width;
    return {
      x: (e.clientX - box.left) / unit + VIEW.left,
      y: -((e.clientY - box.top) / unit + VIEW.top),
    };
  };
  const onKey = (e: KeyboardEvent) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ];
    if (way) {
      e.preventDefault();
      const by = e.shiftKey ? 2 : 8;
      drag({ x: target.x + way[0] * by, y: target.y + way[1] * by });
      window.clearTimeout(pause.current);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      drop();
    }
  };
  // Nobody has to press a second key: when the arrows rest, the arm goes.
  useEffect(() => {
    if (!aim || held.current) return;
    pause.current = window.setTimeout(drop, 700);
    return () => window.clearTimeout(pause.current);
  });

  const setMode = (mode: Mode) => {
    // Back to where the arm came from, so the two ways can be compared.
    const back = tipOf(move.from);
    const far = Math.hypot(back.x - tip.x, back.y - tip.y) > 6;
    begin({ mode, to: move.done ? (far ? back : { x: -tip.x, y: tip.y }) : move.to });
    send();
  };
  const flip = () => {
    const side = move.side === 1 ? -1 : 1;
    begin({ side, to: within(move.done ? tip : move.to, side) });
    send();
  };

  // It moves once by itself.
  useFirstSight(stage, () => {
    if (!useMove.get().done) send();
  });
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const elbow = elbowOf(pose);
  const joints = [
    { name: "Joint 1, DC motor", key: "a1" as const },
    { name: "Joint 2, stepper motor", key: "a2" as const },
  ];
  return (
    <figure className="instrument bench">
      <div className="bench-top">
        <Choice
          label="How the arm gets there"
          name="arm-mode"
          options={MODES}
          on={move.mode}
          onPick={setMode}
        />
        <button type="button" className="button" onClick={flip}>
          Flip the elbow
        </button>
        <div
          ref={stage}
          className="bench-stage"
          style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
        >
          <svg viewBox={`${VIEW.left} ${VIEW.top} ${VIEW.width} ${VIEW.height}`} aria-hidden="true">
            <circle r={REACH_MM} className="bench-dome" />
            <path d={area(move.side)} fill="#16130c" />
            <g
              fill="none"
              stroke="#ffd01f"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {lines.map((d, i) => (
                <path key={i} d={d} />
              ))}
              <path d={way(now, 0, k)} />
              {now.possible ? (
                <path d={way(now, k, 1)} strokeDasharray="7 9" />
              ) : (
                <path
                  d={`M${xy(tip)}L${xy(target)}`}
                  strokeDasharray="7 10"
                  strokeWidth="5"
                  stroke="#ff4326"
                />
              )}
            </g>
            <path d={`M0 ${BASE_MM}V0`} stroke="#16130c" strokeWidth="38" />
            <circle r="19" fill="#16130c" />
            <path d={`M0 0L${xy(elbow)}`} stroke="#fff" strokeWidth="25" strokeLinecap="round" />
            <path
              d={`M${xy(elbow)}L${xy(tip)}`}
              className="bench-fore"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <circle r="5" fill="#16130c" />
            <circle cx={elbow.x} cy={-elbow.y} r="5" fill="#16130c" />
          </svg>
          <button
            type="button"
            className="bench-target"
            style={{
              left: percent((target.x - VIEW.left) / VIEW.width),
              top: percent((-target.y - VIEW.top) / VIEW.height),
            }}
            aria-label={`Target: ${Math.abs(Math.round(target.x))} millimetres ${target.x < 0 ? "left" : "right"}, ${Math.abs(Math.round(target.y))} ${target.y < 0 ? "down" : "up"}. Move it with the arrow keys.`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              held.current = true;
              drag(place(e));
            }}
            onPointerMove={(e) => held.current && drag(place(e))}
            onLostPointerCapture={() => {
              held.current = false;
              drop();
            }}
            onKeyDown={onKey}
          />
        </div>
      </div>
      <div className="bench-plan">
        <p aria-live="polite">
          {!now.possible ? (
            <>
              Part of the line is out of reach. No command is sent.{" "}
              <button type="button" className="as-link" onClick={() => setMode("joints")}>
                Go joint by joint
              </button>
            </>
          ) : now.flips ? (
            "The tip comes back to the same place, with the elbow on the other side."
          ) : move.mode === "line" ? (
            "The tip follows a straight line, but both motors have to vary their speed to get there."
          ) : (
            "Both joints turn evenly. This time the tip follows a curve."
          )}
        </p>
        <dl>
          {joints.map((j) => (
            <div key={j.key} data-joint={j.key}>
              <dt>{j.name}</dt>
              <dd>{Math.round(toDegrees(pose[j.key])).toString().replace("-", "\u2212")}°</dd>
            </div>
          ))}
          <div>
            <dt>Time</dt>
            <dd>{((k * now.ms) / 1000).toFixed(1)} s</dd>
          </div>
        </dl>
        <div className="bench-chart" aria-hidden="true">
          {now.possible && (
            <>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                {joints.map((j) => (
                  <path key={j.key} data-joint={j.key} d={curve(now, j.key)} />
                ))}
              </svg>
              {joints.map((j) => (
                <i key={j.key} style={{ left: percent(k), top: percent(height(pose[j.key])) }} />
              ))}
            </>
          )}
        </div>
      </div>
      <figcaption>
        Drag the yellow dot. The arm is drawn with the lengths and limits of the real one, and the
        black area is everything its tip can reach.
        {lines.length > 1 && (
          <>
            {" "}
            <button type="button" className="as-link" onClick={() => setLines([])}>
              Clear the lines
            </button>
          </>
        )}
      </figcaption>
    </figure>
  );
}
