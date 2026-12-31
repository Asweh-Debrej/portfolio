import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Transcript } from "@/components/instruments/Transcript";
import {
  BLOCK,
  COURSES,
  GRADES,
  hash,
  matches,
  places,
  READ,
  SIGNED_GRADES,
  written,
} from "@/lib/instruments/transcript";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

/** Every value here came out of `src/lib/cipher/sha3.js` in the repository of the project. */
describe("the hash of the project", () => {
  it.each([
    ["", "822427778224277734092e5334092e53eeef9f88eeef9f88e394f937e394f937"],
    ["abc", "bd9d0065bd9d00658a9c78f58a9c78f580dcfaf980dcfaf951d8918e51d8918e"],
    // One character short of a block, a whole one, and one that begins a second.
    ["a".repeat(BLOCK - 1), "a1adbdb1a1adbdb114621cb614621cb662c3445662c34456c5027b71c5027b71"],
    ["a".repeat(BLOCK), "5f2dfaa15f2dfaa1f671ba7bf671ba7b3ca252de3ca252de03c3aea703c3aea7"],
    [
      "a".repeat(BLOCK) + "b".repeat(300),
      "36c8208836c820880883284c0883284cc59a5f06c59a5f066d87f2676d87f267",
    ],
  ])("agrees with the original on text %#", (text, digest) => {
    expect(hash(text)).toBe(digest);
  });

  it("gives the hash that can be read in the screens for their five courses", () => {
    expect(hash(written(SIGNED_GRADES.slice(0, 5)))).toBe(
      "27f73d7c27f73d7c2caf9a722caf9a724786b89c4786b89ce1495dfce1495dfc",
    );
  });

  it("reads the first 200 characters of every block and none of the others", () => {
    const with_ = (i: number) => hash("a".repeat(i) + "z" + "a".repeat(2 * BLOCK - i));
    const plain = hash("a".repeat(2 * BLOCK + 1));
    for (const start of [0, BLOCK]) {
      expect(with_(start + READ - 1)).not.toBe(plain);
      expect(with_(start + READ)).toBe(plain);
      expect(with_(start + BLOCK - 1)).toBe(plain);
    }
  });
});

describe("a transcript with ten courses", () => {
  it("fits into one block and keeps two of its grades in the part that is read", () => {
    const text = written(SIGNED_GRADES);
    expect(text).toHaveLength(727);
    expect(places(text)).toEqual([111, 181, 247, 309, 378, 445, 507, 574, 643, 709]);
    places(text).forEach((at, i) => expect(text.startsWith(`${SIGNED_GRADES[i]}"`, at)).toBe(true));
  });

  it("notices a change of the first two grades, except from A to D, and of no other", () => {
    const missed = COURSES.map((_, i) =>
      GRADES.filter(
        (g) => g !== SIGNED_GRADES[i] && matches(SIGNED_GRADES.map((s, k) => (k === i ? g : s))),
      ).join(" "),
    );
    const others = SIGNED_GRADES.slice(2).map((s) => GRADES.filter((g) => g !== s).join(" "));
    expect(missed).toEqual(["D", "", ...others]);
  });
});

describe("the transcript in the window", () => {
  beforeEach(() => useInstrumentStore.setState({}, true));
  const key = (code: string) => screen.getByRole("button", { name: new RegExp(`^${code}`) });

  it("says what the check says, and starts over without losing the focus", () => {
    const { container } = render(<Transcript />);
    const verdict = container.querySelector("strong")!;
    expect(verdict).toHaveTextContent("Match");
    expect(container.querySelectorAll(".transcript-text i")).toHaveLength(BLOCK);

    fireEvent.click(key("CT105"));
    expect(key("CT105")).toHaveAccessibleName("CT105 B, Jaringan Komputer");
    expect(verdict).toHaveTextContent(/^Match$/);
    expect(container.querySelector("[data-on]")).toHaveTextContent("misses the change");
    expect(container.querySelectorAll("[data-lit]")).toHaveLength(1);

    fireEvent.click(key("CT102"));
    expect(verdict).toHaveTextContent("No match");
    expect(container.querySelector("[data-on]")).toHaveTextContent("Two grades have changed.");

    fireEvent.click(within(container).getByRole("button", { name: "Start over" }));
    expect(verdict).toHaveTextContent(/^Match$/);
    expect(key("CT101")).toHaveFocus();
  });
});
