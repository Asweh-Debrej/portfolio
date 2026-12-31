import type { CSSProperties, ReactNode } from "react";
import { rigStyle } from "@/lib/work-colors";
import { works } from "@/lib/works.generated";

/** A truck with a name on its load, seen from above. On this site it always means: this opens. */
export function RigShape({ name, style }: { name: string; style: CSSProperties }) {
  return (
    <span className="rig" style={style}>
      <span>{name}</span>
      <i />
    </span>
  );
}

interface Props {
  slug: string;
  /** What it stands on, if that is not the page. A truck of the same colour turns white. */
  field?: string;
}

/** The truck of a work, as a link of its own. */
export function Rig({ slug, field = "page" }: Props) {
  const { name, accent } = works.find((w) => w.slug === slug)!;
  return (
    <a href={`/projects/${slug}/`} className="rig-link">
      <RigShape name={name} style={rigStyle(accent, field)} />
    </a>
  );
}

/** The truck that leads to me, and a few words before it. Yellow on plain paper, white on the colour of a work. */
export function WriteToMe({ field, children }: { field?: string; children: ReactNode }) {
  return (
    <div className="write-to-me">
      <b>{children}</b>
      <a href="/contact/" className="rig-link">
        <RigShape
          name="Write to me"
          style={field ? rigStyle("#ffffff", field) : rigStyle("#ffd01f", "page")}
        />
      </a>
    </div>
  );
}
