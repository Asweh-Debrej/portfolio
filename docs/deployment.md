# Deployment

> How to ship the static export.

## Output

`npm run build` writes a fully static site to `out/` (configured via
`output: "export"` in `next.config.mjs`). The folder is self-contained: no
Node runtime needed at the edge.

## Vercel

1. Import the repository in Vercel.
2. Framework preset: **Other** (not "Next.js"), so it serves `out/` as static.
   Or keep the "Next.js" preset; both work because the export step produces a
   vanilla static site.
3. Build command: `npm run build`.
4. Output directory: `out`.
5. The included [`vercel.json`](../vercel.json) sets long-lived cache headers
   for `_next/static/*` and asset files, plus standard security headers.

## Any static host

The site works on Netlify, Cloudflare Pages, GitHub Pages, or `npx serve`:

```bash
npm run build
npx serve out
```

## Environment variables

Only one is meaningful at build time:

- `NEXT_PUBLIC_SITE_URL`, used by `app/sitemap.ts` and `app/robots.ts`. Set
  this in your hosting platform. Defaults to `https://asweh.com` if unset, see
  [`lib/site-config.ts`](../lib/site-config.ts).

There are **no runtime secrets**. Do not introduce any; the site is meant
to be public, cacheable HTML/JS.

## SEO checks before shipping

- `out/sitemap.xml` includes the five fixed pages and every project.
- `out/robots.txt` references the sitemap.
- Every page sets its own canonical URL and link preview through
  `lib/page-metadata.ts`.
- `public/og/` has one image per project plus `default.png`. Redraw them with
  `npm run gen:og` after a build, when a name, `what`, colour, toy or the first screen has
  changed.
- `public/icon-<paint>.svg`, `app/favicon.ico` and `app/apple-icon.png` are the logo.
  `npm run gen:logo` makes them from `brand/`, see [logo.md](./logo.md). The first two have no
  hash in their names, so a browser may show an older icon for some time.

## Cache strategy

| Path                       | Cache-Control                                |
| -------------------------- | -------------------------------------------- |
| `/_next/static/*`          | `public, max-age=31536000, immutable`        |
| `*.svg,png,jpg,webp,…`     | `public, max-age=31536000, immutable`        |
| Everything else            | default (Vercel decides; usually s-maxage)   |

Next.js puts a content hash in the names of its own assets, so a long cache is
safe for those. **Files in `public/` have no hash.** Give a changed screenshot or
link preview a new name, or returning visitors keep the old one for a year.

## CI smoke tests (suggested)

A minimal CI workflow should run, in order:

```
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
```

Optional: serve `out/` and run a Lighthouse pass.
