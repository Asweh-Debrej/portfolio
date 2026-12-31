/**
 * Single source of truth for all site-level constants.
 *
 * Centralised here so that layout.tsx, sitemap.ts, robots.ts, and
 * per-route generateMetadata() all read from one place instead of
 * duplicating strings or importing from each other.
 */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://asweh.com";

/** The address as people type it, which is also the name of the desk. */
export const SITE_HOST = "asweh.com";
export const SITE_NAME = "Farhan Syakir";
export const SITE_TITLE = "Farhan Syakir, software engineer in Bandung";

/**
 * At most 160 characters, the display limit in search results. Longer text is
 * cut without a warning, so `tests/content.test.ts` checks it.
 */
export const SITE_DESCRIPTION =
  "Farhan Syakir (Asweh), software engineer in Bandung and founder of TanoshiGo. Explore my projects through interactive demos, from industrial software to games.";

/** Formal name with both degrees, for metadata and the profile. */
export const AUTHOR_NAME = "Muhamad Farhan Syakir, S.T., M.T.";
export const AUTHOR_SHORT = "Farhan Syakir";
export const AUTHOR_ALIASES = ["Farhan Syakir", "Asweh", "Aan"];

/**
 * A constant, not `new Date().getFullYear()`: a static export bakes the year in
 * at build time and the client would compute another one after New Year. Bump it
 * each January, together with the licence note in `README.md`.
 */
export const COPYRIGHT_YEAR = 2026;

export const GITHUB_URL = "https://github.com/Asweh-Debrej";
export const LINKEDIN_URL = "https://linkedin.com/in/muhamadfarhansyakir";
export const EMAIL = "aswehdebrej@gmail.com";

/** For pages about no work in particular. A work brings its own tags and tools. */
export const DEFAULT_KEYWORDS: string[] = [
  "Muhamad Farhan Syakir",
  "Farhan Syakir",
  "Asweh",
  "software engineer",
  "Institut Teknologi Bandung",
  "Bandung",
  "Indonesia",
  "portfolio",
];
