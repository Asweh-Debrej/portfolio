"use client";

import { type CSSProperties, type KeyboardEvent, type MouseEvent, useRef, useState } from "react";
import { Choice } from "@/components/Choice";
import {
  apart,
  COLUMNS,
  coverage,
  FIRST_PIECES,
  PLANTS,
  press,
  reach,
  ROWS,
  type Shape,
  SHAPES,
} from "@/lib/instruments/coverage";
import { remember } from "@/lib/store/instrumentStore";

const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const useGarden = remember("garden", FIRST_PIECES);
const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));

/** Sixteen plants to cover. A press on a tile puts down the chosen shape, another takes it away. */
export function Garden() {
  const pieces = useGarden();
  const [shape, setShape] = useState<Shape>("diamond");
  /** The tile under the pointer or the arrow keys, and whether the keys brought it there. */
  const [over, setOver] = useState<{ tile: number; keys: boolean } | null>(null);
  /** Where a shape was put down or taken away last. The change spreads from there. */
  const [last, setLast] = useState<number | null>(null);
  const field = useRef<HTMLDivElement>(null);

  const cover = coverage(pieces);
  const missed = PLANTS.filter((t) => !cover[t]).length;
  const untouched =
    pieces.length === FIRST_PIECES.length &&
    pieces.every((p, i) => p.tile === FIRST_PIECES[i].tile && p.shape === FIRST_PIECES[i].shape);
  const standing = (tile: number) => pieces.find((p) => p.tile === tile)?.shape;
  /** The shape that a press would put down here, or take away. */
  const held = over && !PLANTS.includes(over.tile) ? (standing(over.tile) ?? shape) : undefined;
  const near = new Set(held ? reach({ tile: over!.tile, shape: held }) : []);
  const put = (tile: number) => {
    if (PLANTS.includes(tile)) return;
    setLast(tile);
    useGarden.set(press(pieces, tile, shape));
  };
  const startOver = () => {
    setLast(null);
    useGarden.reset();
    // The button goes away with the last change, so the field takes the focus back.
    field.current?.focus({ preventScroll: true });
  };

  const under = (e: MouseEvent) => {
    const box = field.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * COLUMNS);
    const y = Math.floor(((e.clientY - box.top) / box.height) * ROWS);
    return clamp(y, ROWS - 1) * COLUMNS + clamp(x, COLUMNS - 1);
  };
  const onKey = (e: KeyboardEvent) => {
    const way = KEYS[e.key];
    const from = over?.tile ?? Math.floor((COLUMNS * ROWS) / 2);
    if (way) {
      const x = clamp((from % COLUMNS) + way[0], COLUMNS - 1);
      setOver({
        tile: clamp(Math.floor(from / COLUMNS) + way[1], ROWS - 1) * COLUMNS + x,
        keys: true,
      });
    } else if (e.key === "Enter" || e.key === " ") {
      put(from);
      setOver({ tile: from, keys: true });
    } else return;
    e.preventDefault();
  };
  const inWords = (tile: number) => {
    const here = standing(tile)
      ? `a ${SHAPES[standing(tile)!].name.toLowerCase()} stands here`
      : PLANTS.includes(tile)
        ? `a plant, ${cover[tile] ? "covered" : "missed"}`
        : cover[tile]
          ? "covered"
          : "nothing";
    return `Column ${(tile % COLUMNS) + 1}, row ${Math.floor(tile / COLUMNS) + 1}: ${here}`;
  };

  return (
    <figure className="instrument garden">
      <div
        ref={field}
        className="garden-field"
        role="application"
        tabIndex={0}
        aria-label={`A garden of ${COLUMNS} by ${ROWS} tiles. Arrow keys move, Enter puts a shape down or takes it away.`}
        onPointerMove={(e) => e.pointerType === "mouse" && setOver({ tile: under(e), keys: false })}
        onPointerLeave={() => setOver(null)}
        onBlur={() => setOver(null)}
        onClick={(e) => put(under(e))}
        onKeyDown={onKey}
      >
        {cover.map((times, tile) => (
          <i
            key={tile}
            style={last === null ? undefined : ({ "--away": apart(last, tile) } as CSSProperties)}
            data-times={Math.min(times, 2) || undefined}
            data-near={near.has(tile) || undefined}
            data-cursor={over?.tile === tile || undefined}
            data-plant={PLANTS.includes(tile) ? (times ? "covered" : "missed") : undefined}
            data-piece={over?.tile === tile ? held : standing(tile)}
          />
        ))}
      </div>
      <p className="sr-only" role="status">
        {over?.keys && inWords(over.tile)}
      </p>
      <div className="garden-says">
        <h2 aria-live="polite">
          {missed
            ? `${missed} of ${PLANTS.length} plants missed`
            : `All ${PLANTS.length} plants covered`}
        </h2>
        <Choice
          label="Shape to put down"
          name="garden-shape"
          options={(Object.keys(SHAPES) as Shape[]).map((key) => ({
            key,
            text: (
              <>
                <i data-shape={key} />
                {SHAPES[key].name}
              </>
            ),
          }))}
          on={shape}
          onPick={setShape}
        />
        <p>
          Both shapes cover 24 tiles. Press a tile to place or remove one. Can you cover every plant
          with three?
        </p>
      </div>
      <figcaption>
        Mint tiles are covered once, yellow tiles more than once. A red ring means a plant was
        missed. The demo uses the same coverage rules as the tool.{" "}
        {!untouched && (
          <button type="button" className="as-link" onClick={startOver}>
            Start over
          </button>
        )}
      </figcaption>
    </figure>
  );
}
