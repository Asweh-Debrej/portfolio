/**
 * Project frontmatter. Kept apart from `lib/projects.ts` so the generated
 * files can import it without a cycle.
 */

export interface ProjectLink {
  label: string;
  href: string;
}

/** How much of the work was mine to do. */
export const PARTS = ["On my own", "Leading a team", "In a team"] as const;
/** Who it was made for, in the order the list shows them. */
export const AUDIENCES = [
  "Companies",
  "Government",
  "Learners",
  "Research",
  "Players",
  "Everyone",
] as const;

/** What the desk needs before a work is opened. Part of every page, so keep it small. */
export interface Work {
  slug: string;
  /** Short name, for the plate, the truck and the window title. */
  name: string;
  /** Two to five words under the name. */
  what: string;
  /** Where it stands, painted on the strip of its window. */
  stage: string;
  /** The same in one honest line. */
  status: string;
  /** What I was on it, short enough for a list. */
  role: string;
  /** Most recent year of real work on it. */
  year: number;
  /** Colour of its window and its truck, #rrggbb. */
  accent: string;
}

export interface ProjectMeta extends Work {
  /** Full name, for the browser tab and search results. */
  title: string;
  /** One or two sentences: what it is and for whom. */
  lead: string;
  links: ProjectLink[];
  part: (typeof PARTS)[number];
  audience: (typeof AUDIENCES)[number];
  /** One sentence for search results and link previews. */
  summary: string;
  /** Editorial order, unique, lowest first. */
  rank: number;
  stack: string[];
  tags: string[];
  /** What the works below have in common with this one, as a few words before their names. */
  relation: string;
  /** Slugs of the works to go on to. */
  related: string[];
}
