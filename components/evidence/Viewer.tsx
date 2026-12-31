"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { type ShotName, sizeOf } from "./ShotImage";
import { DATA, sourceOf } from "./source";

interface Props {
  shots: { name: ShotName; alt: string; text?: string }[];
  /** The one it begins with. */
  at?: number;
  onClose: () => void;
}

const day = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });

/**
 * How wide a picture stands. One of a whole window fills the screen, and on a phone it
 * stays large enough to read and is pushed around. Phones were captured at twice their size.
 */
const widthOf = ({ w, h }: { w: number; h: number }) =>
  w > h || w > 800 ? `min(${w}px, max(100vw, 1000px))` : `min(${w / 2}px, 100vw)`;

/** Screenshots on the whole screen, one at a time, with where they come from. */
export function Viewer({ shots, at: first = 0, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(first);
  const { name, alt, text } = shots[at];
  const { w, h } = sizeOf(name);
  const source = sourceOf(name);
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  const close = () => dialog.current!.close();
  const go = (by: number) => {
    setAt((i) => (i + by + shots.length) % shots.length);
    dialog.current!.scrollTo(0, 0);
  };
  const leaf = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || shots.length < 2) return;
    e.preventDefault();
    go(by);
  };
  return (
    <dialog ref={dialog} className="viewer" aria-label="Screens" onClose={onClose} onKeyDown={leaf}>
      <div className="viewer-in">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
        <img
          key={name}
          src={`/work/${name}.webp`}
          width={w}
          height={h}
          style={{ width: widthOf({ w, h }) }}
          alt={alt}
          onClick={close}
        />
        <div className="viewer-words">
          <p aria-live="polite">
            {text ?? alt}
            {source && (
              <small>
                {source.app}, saved {day(source.taken)}. {DATA[source.data]}
              </small>
            )}
          </p>
          {shots.length > 1 && (
            <div>
              <button type="button" onClick={() => go(-1)} aria-label="Previous picture">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M12.5 4 6 10l6.5 6" />
                </svg>
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next picture">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M7.5 4 14 10l-6.5 6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
      <button type="button" className="viewer-close" onClick={close} aria-label="Close the picture">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
        </svg>
      </button>
    </dialog>
  );
}
