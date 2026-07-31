/**
 * Single source of truth for all site-level constants.
 *
 * Centralised here so that layout.tsx, sitemap.ts, robots.ts, and
 * per-route generateMetadata() all read from one place instead of
 * duplicating strings or importing from each other.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://asweh.com";

export const SITE_NAME = "Aan Portfolio";

/**
 * 155 chars, within the 160-char SERP display limit. Recount before editing:
 * anything past 160 is silently truncated in results, and this string is
 * reused verbatim by layout.tsx and every per-route generateMetadata().
 * Includes name, location, and key domains for keyword relevance.
 */
export const SITE_DESCRIPTION =
  "Portfolio of Muhamad Farhan Syakir, software engineer and researcher in Bandung, Indonesia. Full-stack platforms, applied ML, and XR in a desktop-style UI.";

/**
 * Stays `S.T.` (the S1 title) until the S2 actually completes: defense is
 * Aug 2026, graduation Sep 2026. Changing it early would be a false claim on
 * every page's `authors` metadata and in the Person / SoftwareSourceCode
 * JSON-LD. Do not make this date-conditional either, the static export must
 * stay deterministic. See docs/content.md.
 */
export const AUTHOR_NAME = "Muhamad Farhan Syakir, S.T.";
export const AUTHOR_SHORT = "Aan";

/**
 * Copyright year shown in the mobile footer. Deliberately a constant, not
 * `new Date().getFullYear()`: under `output: "export"` the year would be baked
 * into the HTML at build time and recomputed on the client, so the two would
 * disagree after any New Year and React would flag a hydration mismatch.
 * `Taskbar`'s clock solves the same problem with a null placeholder, but a
 * copyright line has to be in the crawled HTML. Bump this by hand each January;
 * it must match the license header in `README.md`.
 */
export const COPYRIGHT_YEAR = 2026;

export const GITHUB_URL = "https://github.com/Asweh-Debrej";
export const LINKEDIN_URL = "https://linkedin.com/in/muhamadfarhansyakir";
export const EMAIL = "aswehdebrej@gmail.com";

/**
 * Base keyword list applied to every page. Keep it to site-wide angles.
 * Per-route generateMetadata() already merges each project's `tags` and
 * `stack`, so per-project tech (Rust, Tauri, SHAP, ...) is covered there and
 * does not need repeating here.
 */
export const DEFAULT_KEYWORDS: string[] = [
  "Muhamad Farhan Syakir",
  "Aan",
  "Asweh",
  "portfolio",
  "software engineer",
  "software engineering",
  "web development",
  "full-stack developer",
  "Next.js",
  "TypeScript",
  "React",
  "ITB",
  "Institut Teknologi Bandung",
  "Bandung",
  "Indonesia",
  "machine learning",
  "explainable AI",
  "education technology",
  "applied research",
  "robotics",
  "XR",
  "interactive portfolio",
  "desktop OS",
];
