import type { CSSProperties } from "react";
import shots from "@/lib/shots.json";

export type ShotName = keyof typeof shots;

export interface Size {
  w: number;
  h: number;
  /** Width of the smaller copy, when there is one. */
  half?: number;
  /** A narrower cut for phones, when the picture would get too small there. */
  phone?: { w: number; h: number };
}
export const sizeOf = (name: ShotName): Size => shots[name];

/** Width over height. */
export const ratio = (name: ShotName) => shots[name].w / shots[name].h;

interface Props {
  name: ShotName;
  alt: string;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
}

/** A screenshot from `public/work`, sized from the manifest so nothing shifts. */
export function ShotImage({ name, alt, sizes = "100vw", className, style }: Props) {
  const { w, h, half } = sizeOf(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser
    <img
      src={`/work/${name}.webp`}
      srcSet={half ? `/work/${name}-half.webp ${half}w, /work/${name}.webp ${w}w` : undefined}
      sizes={half ? sizes : undefined}
      width={w}
      height={h}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      style={style}
    />
  );
}
