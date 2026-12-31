/**
 * Every project with all of its metadata. For pages and for the list of works;
 * the desk itself uses the smaller `lib/works.generated.ts`.
 */

import { projects } from "./projects.generated";
import type { ProjectMeta } from "./projects-types";

const bySlug = new Map(projects.map((p) => [p.slug, p]));

/** Every project, most relevant first. */
export const listProjects = (): ProjectMeta[] => projects;
export const getProject = (slug: string): ProjectMeta | undefined => bySlug.get(slug);

/**
 * Where the editorial order changes weight: so many works on the first screen, so
 * many along the road below it, and the rest as plain text. The desk and the list
 * of all work both show these three sizes.
 */
export const WEIGHTS = { first: 5, road: 8 };

export type { ProjectMeta };
