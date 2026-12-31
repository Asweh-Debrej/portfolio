import type { CSSProperties, ReactNode } from "react";
import { SMALL } from "@/components/toys/small";
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site-config";
import { PHONE_FIRST } from "@/lib/toys/road";
import { works } from "@/lib/works.generated";
import { Cell } from "./Cell";
import { PaintPots } from "./Paint";
import { Rider } from "./Rider";
import * as way from "./way";

const work = (slug: string) => {
  const { name, accent, what } = works.find((w) => w.slug === slug)!;
  return { name, accent, what, href: `/projects/${slug}/` };
};

/** The five works on the first screen, in reading order. All but the road stand where a window opens. */
const FIRST = [
  { slug: "ritase", toy: "road", greet: 500 },
  { slug: "tanoshigo", toy: "cards", greet: 2600 },
  { slug: "wira-truckscale", toy: "scale", greet: 5200 },
  { slug: "spbe-maturity-toolkit", toy: "coins", greet: 1200 },
  { slug: "robotic-arm-control", toy: "arm", words: "Steered from a browser" },
];
/** Other words than in the list of works: this one is known here by where it was shown. */
const WORDS: Record<string, string> = { "mindverse-xr": "A mixed-reality lab demo" };
const SMALLER = works.slice(FIRST.length + way.STOPS.length);

type At = readonly [number, number];
/** A position for one layout. The style sheet picks the pair of the layout it is in. */
const at = (prefix: string, [x, y]: At) =>
  ({ [`--${prefix}x`]: x, [`--${prefix}y`]: y }) as CSSProperties;
/** `x` and `y` on a desk, `px` and `py` on a phone. An `l` in front is for the label. */
const spots = (desk: way.Spot | undefined, phone: way.Spot) => ({
  ...(desk && { ...at("", desk.toy), ...at("l", desk.plate) }),
  ...at("p", phone.toy),
  ...at("lp", phone.plate),
});

interface WayProps {
  road: { d: string; marks: string; end: { x: number; y: number } };
  w: number;
  h: number;
  className: string;
  children?: ReactNode;
}

function Way({ road: { d, marks, end }, w, h, className, children }: WayProps) {
  return (
    <svg className={`way-road ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={d} />
      <circle cx={end.x} cy={end.y} r=".5" />
      <path d={marks} className="dashes" />
      {children}
    </svg>
  );
}

/**
 * The desk without its windows: who I am, five works, and one road that runs
 * past the others down to the way to reach me. Plain links and plain text, so it
 * is complete before any script has loaded. `behind` a window it starts out with
 * room for one.
 */
export function Board({ behind = false }: { behind?: boolean }) {
  // The page belongs to the open window then, and so does its heading.
  const Title = behind ? "p" : "h1";
  // The usual window covers these. Measuring corrects it on screens where it does not.
  const tucked = behind ? "" : undefined;
  return (
    <div className="board">
      <div className="first" style={{ "--ph": PHONE_FIRST } as CSSProperties}>
        <Title className="name" data-room="shrink" data-tucked={tucked}>
          Farhan
          <br />
          Syakir
        </Title>
        <div className="intro" data-room data-tucked={tucked}>
          <p>
            I’m a software engineer in Bandung. At Wira Utama I build software for trucks and heavy
            equipment. In my own time I run TanoshiGo, my Japanese learning app.
          </p>
          <p>Press a shape to play, a&nbsp;name to&nbsp;open.</p>
        </div>
        <Way road={way.phoneRoad} w={14.45} h={PHONE_FIRST} className="on-phone">
          <Rider {...way.phoneRoad.route} />
        </Way>
        <ul>
          {FIRST.map(({ slug, toy, greet, words }) => (
            <Cell
              key={slug}
              toy={toy}
              words={words}
              greet={greet}
              className={`c-${toy}`}
              style={spots(undefined, way.FIRST_ON_PHONE[toy])}
              stepsAside
              tucked={behind && toy !== "road"}
              {...work(slug)}
            />
          ))}
        </ul>
      </div>

      <div
        className="way"
        style={{ "--h": way.deskHeight, "--ph": way.phoneHeight } as CSSProperties}
      >
        <Way road={way.deskRoad} w={27.6} h={way.deskHeight} className="on-desk">
          <Rider {...way.deskRoad.route} />
        </Way>
        <Way road={way.ground} w={27.6} h={way.deskHeight} className="ground on-desk" />
        <ul>
          {way.STOPS.map(({ slug, toy, words, desk, phone }, i) => (
            <Cell
              key={slug}
              toy={toy}
              words={words}
              // Two share a straight on a desk, and they take turns.
              greet={i % 2 ? 1400 : undefined}
              className="stop"
              style={spots(desk, phone)}
              {...work(slug)}
            />
          ))}
        </ul>

        <section
          className="small"
          style={{ ...at("", way.deskList), ...at("p", way.phoneList) }}
          aria-labelledby="smaller"
        >
          <h2 id="smaller">Other projects</h2>
          <ul>
            {SMALLER.map(({ slug }, i) => (
              <Cell
                key={slug}
                steps={SMALL[slug]}
                words={WORDS[slug]}
                greet={300 + 450 * i}
                {...work(slug)}
              />
            ))}
          </ul>
        </section>

        <section
          className="end"
          style={{ ...at("", way.deskEnd), ...at("p", way.phoneEnd) }}
          aria-labelledby="write"
        >
          <h2 id="write">
            <a href={`mailto:${EMAIL}`}>Write to me</a>
          </h2>
          <div className="end-more">
            <p>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
            <ul>
              <Out href={LINKEDIN_URL}>LinkedIn</Out>
              <Out href={GITHUB_URL}>GitHub</Out>
              <Out href="/resume/">Resume</Out>
            </ul>
            <p className="end-open">
              Open to freelance work, research collaborations and new&nbsp;roles.
            </p>
            <PaintPots place="end" />
          </div>
        </section>
      </div>
    </div>
  );
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <a href={href}>{children}</a>
    </li>
  );
}
