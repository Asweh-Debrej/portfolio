import type { CSSProperties } from "react";
import { CASES } from "@/lib/instruments/paragon";

const DEGREE = 40;
const at = DEGREE - 1;
const POPS = ["1 million", "5 million", "10 million"];

const [first] = CASES;
/** What the Paragon costs before anything is paid for its degree. */
const ITSELF = first.costs[0];
const ROWS = [
  { name: "No pops and no new towers", price: first.bare[at] },
  { name: `${first.towers[at]} new towers`, price: first.costs[at] },
  ...CASES.slice(1).map((c, i) => ({ name: `${POPS[i]} pops`, price: c.bare[at] })),
];
const MOST = Math.max(...ROWS.map((r) => r.price));

const dollars = (v: number) => `$${v.toLocaleString("en")}`;

/** One degree and five ways to pay for it. */
export function Prices() {
  return (
    <figure className="prices" style={{ "--itself": ITSELF / MOST } as CSSProperties}>
      <h3>The price of degree {DEGREE}</h3>
      <ul>
        {ROWS.map(({ name, price }) => (
          <li key={name}>
            {name} <b>{dollars(price)}</b>
            <i aria-hidden="true" style={{ "--w": price / MOST } as CSSProperties} />
          </li>
        ))}
      </ul>
      <figcaption>
        White is the Paragon itself, {dollars(ITSELF)}. With pops, these are the prices without new
        towers. The same Paragon and the same rules as in the drawing at the top.
      </figcaption>
    </figure>
  );
}
