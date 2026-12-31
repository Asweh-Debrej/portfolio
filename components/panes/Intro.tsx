import type { ProjectMeta } from "@/lib/projects-types";

export type IntroProps = Pick<ProjectMeta, "lead" | "status" | "role" | "year"> &
  Partial<Pick<ProjectMeta, "links">>;

/**
 * What a work is, where it stands and what I was on it. It comes after the first thing
 * in the window, so that a visitor sees the work before reading about it.
 */
export function Intro({ lead, status, role, year, links }: IntroProps) {
  return (
    <div className="brief">
      <p>{lead}</p>
      <dl>
        <div>
          <dt>Status</dt> <dd>{status}</dd>
        </div>
        <div>
          <dt>My role</dt>{" "}
          <dd>
            {role}, {year}
          </dd>
        </div>
      </dl>
      {links && (
        <ul className="pane-links">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
