import type { ReactNode } from "react";

interface JobProps {
  title: string;
  /** The page of the work, which the title opens. */
  work?: string;
  /** Employer or school. */
  at?: string;
  /** `Oct 2026 – present`, written like in the PDF. */
  when: string;
  /** The kind of work, or what else belongs under the dates. */
  where?: string;
  children?: ReactNode;
}

/** One entry of the resume: when and where on the left, what on the right. */
export function Job({ title, work, at, when, where, children }: JobProps) {
  return (
    <section className="job">
      <h3>
        {work ? <a href={`/projects/${work}/`}>{title}</a> : title}
        {at && (
          <>
            , <span>{at}</span>
          </>
        )}
      </h3>
      <p>
        <span>{when}</span>
        {where && <span>{where}</span>}
      </p>
      {children && <div>{children}</div>}
    </section>
  );
}

/** What a piece of work was made with, at the end of its text. */
export function Tools({ children }: { children: ReactNode }) {
  return <span className="tools">{children}</span>;
}

/** Words on the left, what belongs to them on the right. */
export function Pairs({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="pairs">
      {rows.map(([name, text]) => (
        <div key={name} className="job">
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
