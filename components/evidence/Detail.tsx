"use client";

import dynamic from "next/dynamic";
import { type CSSProperties, type ReactNode, useState } from "react";
import { opensHere } from "./opensHere";
import { type ShotName, ShotImage, sizeOf } from "./ShotImage";

const Viewer = dynamic(() => import("./Viewer").then((m) => m.Viewer), { ssr: false });

/** Where a window is one column and as wide as the screen. */
const PHONE = "(max-width: 599.98px)";

export interface DetailProps {
  name: ShotName;
  alt: string;
  /** The whole screen it was cut out of, and what there is to see on it. */
  whole?: ShotName;
  wholeAlt?: string;
  /** For a white piece on a white card: a field in the colour of the work around it. */
  mat?: boolean;
  children?: ReactNode;
}

/**
 * A piece of a real screen, about as large as in the program itself, so that it can be
 * read. Only what the text is about. The whole screen is one press away.
 */
export function Detail({ name, alt, whole, wholeAlt = alt, mat, children }: DetailProps) {
  const [open, setOpen] = useState(false);
  const { w, phone } = sizeOf(name);
  // Captured at twice the size it had on the screen.
  const style = { "--w": `${w / 2}px`, "--pw": `${(phone?.w ?? w) / 2}px` } as CSSProperties;
  return (
    <figure className="detail" style={style}>
      <picture data-mat={mat} onClick={whole && (() => setOpen(true))}>
        {phone && (
          <source
            media={PHONE}
            srcSet={`/work/${name}-phone.webp`}
            width={phone.w}
            height={phone.h}
          />
        )}
        <ShotImage name={name} alt={alt} sizes={`min(${Math.round(w * 0.6)}px, 92vw)`} />
      </picture>
      {(children || whole) && (
        <figcaption>
          {children}{" "}
          {whole && (
            <a
              className="whole"
              href={`/work/${whole}.webp`}
              onClick={(e) => opensHere(e) && setOpen(true)}
            >
              See the whole screen
            </a>
          )}
        </figcaption>
      )}
      {open && <Viewer shots={[{ name: whole!, alt: wholeAlt }]} onClose={() => setOpen(false)} />}
    </figure>
  );
}
