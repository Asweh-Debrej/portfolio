"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { opensHere } from "./opensHere";
import { ratio, ShotImage, type ShotName } from "./ShotImage";

const Viewer = dynamic(() => import("./Viewer").then((m) => m.Viewer), { ssr: false });

/**
 * One screenshot that opens at full size. A wide one gets small, so it carries the
 * same plus as a window. Without scripts it is a plain link to the file.
 */
export function Screen({ name, alt, sizes }: { name: ShotName; alt: string; sizes?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        href={`/work/${name}.webp`}
        onClick={(e) => opensHere(e) && setOpen(true)}
        aria-label={`${alt} Open at full size`}
      >
        <ShotImage name={name} alt="" sizes={sizes} />
        {ratio(name) > 1 && (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 5v10M5 10h10" />
          </svg>
        )}
      </a>
      {open && <Viewer shots={[{ name, alt }]} onClose={() => setOpen(false)} />}
    </>
  );
}
