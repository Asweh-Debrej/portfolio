/**
 * Everything that can be opened, and its address. Works live under `/projects/`,
 * the rest one level up. An address and an open pane are the same thing, so this
 * is the only file that turns one into the other.
 */

import { works } from "@/lib/works.generated";

export interface Place {
  id: string;
  path: string;
  /** On the truck, on the plate and in the browser tab. */
  name: string;
  /** Colour of the pane and its truck. Every colour stands for a work, so the pages of the site have none. */
  color?: string;
  /** Where a work stands, for the strip. */
  stage?: string;
}

const PAGES: Place[] = [
  { id: "projects", path: "/projects/", name: "All work" },
  { id: "about", path: "/about/", name: "About" },
  { id: "resume", path: "/resume/", name: "Resume" },
  { id: "contact", path: "/contact/", name: "Contact" },
];

const places = new Map<string, Place>(
  [
    ...PAGES,
    ...works.map((p) => ({
      id: p.slug,
      path: `/projects/${p.slug}/`,
      name: p.name,
      color: p.accent,
      stage: p.stage,
    })),
  ].map((p) => [p.id, p]),
);
const byPath = new Map([...places.values()].map((p) => [p.path, p.id]));

export const getPlace = (id: string) => places.get(id);
export const isPlace = (id: string) => places.has(id);
export const pathOf = (id: string | undefined) => (id && places.get(id)?.path) || "/";

/** The pane an address stands for: an id, `null` for the desk itself, `undefined` for neither. */
export function idOf(pathname: string): string | null | undefined {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return path === "/" ? null : byPath.get(path);
}
