"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useState } from "react";
import { opensHere } from "@/components/evidence/opensHere";
import { ShotImage, type ShotName, sizeOf } from "@/components/evidence/ShotImage";

const Viewer = dynamic(() => import("@/components/evidence/Viewer").then((m) => m.Viewer), {
  ssr: false,
});

interface StillProps {
  name: ShotName;
  alt: string;
  /** The whole screen it was cut out of. */
  whole?: ShotName;
  children?: ReactNode;
}

/** A dark picture from edge to edge of the window. Its black is the black of the page. */
export function Still({ name, alt, whole = name, children }: StillProps) {
  const [open, setOpen] = useState(false);
  const { phone } = sizeOf(name);
  return (
    <figure className="still">
      <a
        href={`/work/${whole}.webp`}
        aria-label={`${alt} Open at full size`}
        onClick={(e) => opensHere(e) && setOpen(true)}
      >
        <picture>
          {phone && (
            <source
              media="(max-width: 599.98px)"
              srcSet={`/work/${name}-phone.webp`}
              width={phone.w}
              height={phone.h}
            />
          )}
          <ShotImage name={name} alt="" sizes="(min-aspect-ratio: 1/1) 60vw, 100vw" />
        </picture>
      </a>
      {children && <figcaption>{children}</figcaption>}
      {open && <Viewer shots={[{ name: whole, alt }]} onClose={() => setOpen(false)} />}
    </figure>
  );
}

const HUD = [
  { name: "lakshana-hud-left", alt: "A white frame filled with green from the left, and 85%." },
  { name: "lakshana-hud-right", alt: "A green frame with ten cells, nine of them green, and 90%." },
] as const;

/** The two meters, cut out of the corridor, as far apart as they are on the screen. */
export function Hud({ children }: { children: ReactNode }) {
  return (
    <figure className="hud">
      <div>
        {HUD.map(({ name, alt }) => (
          <ShotImage
            key={name}
            name={name}
            alt={alt}
            style={{ flexBasis: `${sizeOf(name).w / 2}px` }}
          />
        ))}
      </div>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
