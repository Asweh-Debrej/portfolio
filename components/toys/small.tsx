import type { CSSProperties } from "react";
import { GAME_STOPS, WAITS } from "@/lib/instruments/pom";
import { letterAt, placeOf, turns } from "@/lib/instruments/vigenere";
import { Drawing, n, t } from "./kit";
import type { StepsProps } from "./Steps";

/**
 * The toys of the smaller works. They are drawn on the server and have two or three
 * states, so all that goes to the browser is a press (`Steps.tsx`) and the rules in
 * `app/toys.css` that move them.
 */
const W = 3.6;
const H = 2.8;
const at = (vars: Record<string, number>) => vars as CSSProperties;

/** One training, and the three competencies of a job it can count for. */
const ENDS = [0.36, 1.4, 2.44];
const ihcd = (
  <Drawing w={W} h={H} className="tiny-fork">
    {ENDS.map((y) => (
      <path key={y} d={`M2.5 ${y}H3.22`} stroke="var(--ink)" strokeWidth=".68" />
    ))}
    {ENDS.map((y, i) => (
      <path
        key={y}
        d={`M.36 1.4H.8C1.75 1.4 1.45 ${y} 2.4 ${y}H3.24`}
        stroke="var(--blue)"
        strokeWidth=".72"
        pathLength={1}
        data-more={i !== 1 || undefined}
      />
    ))}
    {ENDS.map((y) => (
      <circle key={y} cx="3.24" cy={y} r=".17" fill="var(--paper)" />
    ))}
  </Drawing>
);

/** Two ideas, and the line that joins them. */
const mindverse = (
  <Drawing w={W} h={H} className="tiny-orbs">
    <path d="M.86 1.9L2.74 .86" pathLength={1} stroke="var(--ink)" strokeWidth=".4" />
    <circle cx=".86" cy="1.94" r=".86" fill="var(--paper)" />
    <circle cx="2.74" cy=".86" r=".86" fill="var(--pink)" />
  </Drawing>
);

/** Three doors in the dark, and a light. */
const DOORS = [0.7, 1.8, 2.9];
const FLOOR = 2.3;
const lakshana = (
  <span className="tiny-dark" style={{ width: t(W), height: t(H) }}>
    <Drawing w={W} h={H}>
      <rect width={W} height={FLOOR} fill="var(--on)" />
      {DOORS.map((x) => (
        <g key={x} transform={`translate(${x} ${FLOOR})`}>
          <path d="M-.27 .02V-.95a.27 .27 0 0 1 .54 0V.02z" fill="var(--ink)" />
          {x === DOORS[2] ? (
            <path d="M-.1 -.86V-.85M.1 -.86V-.85" className="tiny-eyes" />
          ) : (
            <circle cx=".13" cy="-.52" r=".055" fill="var(--on)" />
          )}
        </g>
      ))}
    </Drawing>
  </span>
);

/** Three wheels of a Vigenère cipher. Each turns as far as its letter of the key says. */
const PITCH = 0.95;
const WORD = "AAN";
const KEY = "CDB";
const by = turns(WORD.length, KEY);
const read = by.map((k, i) => letterAt(placeOf(WORD[i]) + k)).join("");
const cryptography = (
  <Drawing w={W} h={H} className="tiny-wheels">
    {by.map((k, i) => (
      <svg key={i} x={n(i * 1.23)} width="1.14" height={H} viewBox={`0 0 1.14 ${H}`}>
        <rect width="1.14" height={H} rx=".24" fill="#00a565" />
        <rect y={n(1.4 - PITCH / 2)} width="1.14" height={PITCH} fill="var(--paper)" />
        <g style={at({ "--by": n(-k * PITCH) })}>
          {Array.from({ length: k + 3 }, (_, j) => (
            <text key={j} x=".57" y={n(1.4 + (j - 1) * PITCH)} dy=".35em" textAnchor="middle">
              {letterAt(placeOf(WORD[i]) + j - 1 + 26)}
            </text>
          ))}
        </g>
      </svg>
    ))}
  </Drawing>
);

/** A picture goes in on the left and comes out on the right in another format. */
const TILE = 1.3;
const converter = (
  <Drawing w={W} h={H} className="tiny-box">
    {[
      { name: "PNG", x: 0, rest: 0, fill: "var(--paper)" },
      { name: "WebP", x: W / 2, rest: -W / 2, fill: "#ff8a1f" },
    ].map(({ name, x, rest, fill }) => (
      <svg key={name} x={x} width={W / 2} height={H} viewBox={`0 0 ${W / 2} ${H}`}>
        <g transform={`translate(${rest} 1.02)`}>
          <g className="tiny-tile">
            <rect width={TILE} height={TILE} rx=".22" fill={fill} />
            <text x={TILE / 2} y={TILE / 2} dy=".35em" textAnchor="middle">
              {name}
            </text>
          </g>
        </g>
      </svg>
    ))}
    <path
      d="M1.35 2.4V.6a.24 .24 0 0 1 .24 -.24H2.01a.24 .24 0 0 1 .24 .24V2.4z"
      fill="var(--ink)"
    />
    <rect y="2.38" width={W} height=".42" rx=".21" fill="var(--ink)" />
  </Drawing>
);

/** How often the boon strikes, level by level, under the limit of the game and without it. */
const LEVELS = 7;
const rate = (level: number) => n(H * 0.86 * (WAITS[LEVELS - 1] / WAITS[level]));
const limit = rate(GAME_STOPS - 1);
const poms = (
  <Drawing w={W} h={H} className="tiny-bars">
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {Array.from({ length: LEVELS }, (_, i) => (
        <rect
          key={i}
          x={n(i * 0.532)}
          y={n(H - rate(i))}
          width=".41"
          height={H}
          rx=".12"
          fill="var(--red)"
          style={at({ "--by": n(Math.max(0, rate(i) - limit)) })}
        />
      ))}
    </svg>
    <rect
      className="tiny-lid"
      y={n(H - limit - 0.36)}
      width={W}
      height=".3"
      rx=".15"
      fill="var(--ink)"
      style={at({ "--by": n(limit + 0.36 - H) })}
    />
  </Drawing>
);

/** The two shapes of the range tool on a field of five by five. */
const SIDE = 5;
const tiles = Array.from({ length: SIDE * SIDE }, (_, i) => {
  const [dx, dy] = [Math.abs((i % SIDE) - 2), Math.abs(Math.floor(i / SIDE) - 2)];
  return { i, own: !dx && !dy, square: Math.max(dx, dy) <= 1, diamond: dx + dy <= 2 };
});
const count = (shape: "square" | "diamond") => tiles.filter((k) => k[shape] && !k.own).length;
const pixelRange = (
  <Drawing w={H} h={H} className="tiny-field">
    <rect width={H} height={H} rx=".24" fill="var(--ink)" />
    {tiles.map(({ i, own, square, diamond }) => (
      <rect
        key={i}
        x={n(0.13 + (i % SIDE) * 0.515)}
        y={n(0.13 + Math.floor(i / SIDE) * 0.515)}
        width=".48"
        height=".48"
        rx=".07"
        data-in={own ? "own" : `${square ? "square" : ""} ${diamond ? "diamond" : ""}`.trim()}
      />
    ))}
  </Drawing>
);

export const SMALL: Record<string, StepsProps> = {
  ihcd: {
    labels: ["Link the training to three competencies", "Link it to one again"],
    says: ["One training for one competency", "One training for three competencies"],
    children: ihcd,
  },
  "mindverse-xr": {
    labels: ["Join the two ideas", "Take the line away"],
    says: ["Two ideas on their own", "Two ideas joined"],
    children: mindverse,
  },
  "laksha-horror-game": {
    labels: ["Light the next door", "Light the last door", "Light the first door"],
    says: ["Nobody here", "Nobody here either", "Somebody is here"],
    play: 2,
    children: lakshana,
  },
  "ii4031-crypto": {
    labels: [`Encrypt ${WORD}`, `Turn it back to ${WORD}`],
    says: [`${read} is ${WORD} again`, `${WORD} becomes ${read}`],
    children: cryptography,
  },
  "aan-converter": {
    labels: ["Convert the PNG to WebP", "Convert the WebP to PNG"],
    says: ["And back to PNG", "PNG becomes WebP"],
    children: converter,
  },
  "limitless-poms": {
    labels: ["Lift the limit", "Put the limit back"],
    says: [`The game stops at level ${GAME_STOPS}`, `The mod goes on to level ${WAITS.length}`],
    children: poms,
  },
  "pixel-range-measure": {
    labels: ["Change the range to a diamond", "Change the range to a square"],
    says: [`A square of ${count("square")} tiles`, `A diamond of ${count("diamond")} tiles`],
    children: pixelRange,
  },
};
