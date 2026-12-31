import type { ReactNode } from "react";
import { Truck } from "@/components/toys/kit";
import { truckColor } from "@/lib/work-colors";
import { works } from "@/lib/works.generated";
import { Rig } from "@/components/panes/Rig";

/** Things that happened, along a road that runs down the page. */
export function Moments({ children }: { children: ReactNode }) {
  return <ol className="moments">{children}</ol>;
}

interface MomentProps {
  title: string;
  when: string;
  /** Slug of the work it belongs to. Its truck stands on the road beside the text. */
  work: string;
  children: ReactNode;
}

export function Moment({ title, when, work, children }: MomentProps) {
  const { accent } = works.find((w) => w.slug === work)!;
  return (
    <li>
      <svg viewBox="-.72 -.36 1.44 .72" aria-hidden="true">
        <Truck color={truckColor(accent)} />
      </svg>
      <h3>{title}</h3>
      <time>{when}</time>
      {children}
      <Rig slug={work} />
    </li>
  );
}
