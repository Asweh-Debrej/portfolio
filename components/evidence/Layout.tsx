import type { ReactNode } from "react";

interface BesideProps {
  figure: ReactNode;
  /** The figure stands on the left. */
  flip?: boolean;
  children: ReactNode;
}

/** Text with the thing it is about at its side. In a narrow window that comes below it. */
export function Beside({ figure, flip, children }: BesideProps) {
  return (
    <section className="beside" data-flip={flip || undefined}>
      <div>{children}</div>
      {figure}
    </section>
  );
}

/** A part of the page in the full colour of the work, from edge to edge. For what can be operated. */
export function Band({ children }: { children: ReactNode }) {
  return <section className="band">{children}</section>;
}
