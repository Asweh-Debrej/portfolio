# Agent instructions

> Read this first. Detailed topic docs live in [`docs/`](docs/). Every path here is relative to the repository root, which is the Next.js app itself.

## What this project is

A **static Next.js 15** portfolio for Farhan Syakir. The idea is **one road**: a desk on which every work stands as a small toy that really runs, tied together by a road that ends at "Write to me". A name opens its work in a window. Output is a portable `out/` folder served from Vercel or any static host.

## Quality standard

asweh.com is a portfolio and a digital work in its own right. [`docs/quality-standard.md`](docs/quality-standard.md) defines the bar and applies to **all** work here: features, redesigns, refactors, content and revisions.

- **Read it in full before** designing, building or reviewing anything that changes what a visitor sees, hears or can do, or that touches tokens, motion, routing, navigation or a dependency. Read [`docs/quality-baseline.md`](docs/quality-baseline.md) with it for the known gaps.
- **Target:** at least 9/10 on the weighted rubric, with no dimension below 8. Every score needs evidence: a screenshot, a measurement or a `file:line`.
- **Never call work finished** because the code runs, the build passes or the console is clean. Review the built site in a browser at desktop, tablet and mobile sizes first, then name its weakest part.
- **Not finished, whatever the score,** while there is a broken main function, a material accessibility barrier (WCAG 2.2 AA), a significant visual or interaction bug, inaccurate important information, an unjustified performance or usability regression, or a visual inconsistency that disturbs the site's character.
- **Never invent** facts, numbers, results or screenshots. Never pass off a mockup as the product, or a lab measurement as field data.
- **Identity over imitation.** Every design decision needs a contextual, artistic or functional reason. If a layout would fit another site after changing the name and colours, it is not good enough.
- The standard is not a style guide. The idea, palette, layout and motion may all evolve. The fundamentals listed in the document may not.

## Stack at a glance

- Next.js 15 App Router, **`output: "export"`** (static), TypeScript strict.
- **Tailwind v4** with CSS-first `@theme` in [`app/globals.css`](app/globals.css), plus one style sheet per part: `desk`, `toys`, `pane`, `heads`, `prose`, `instruments`, `figures`, `profile`. No `tailwind.config.ts`.
- **Zustand** for two persisted stores, under `aan:*` keys.
- **MDX** for prose, one lazy chunk per article.
- No animation library and no icon library.

## Dev commands

```bash
npm run dev          # localhost:3000. Never while building: both write to .next
npm run lint         # eslint, flat config
npm run typecheck    # tsc --noEmit
npm run test         # vitest (jsdom)
npm run build        # produces ./out/
npm run gen:logo     # icons and colours of the logo, from brand/
npm run gen:og       # link previews and the pieces in All work, after a build. Needs Playwright, see the script
npx prettier --check app components lib content tests scripts docs
```

## Folder cheatsheet

| Folder                    | Holds                                                  |
| ------------------------- | ------------------------------------------------------ |
| `app/`                    | Pages, fonts, CSS                                      |
| `components/desk/`        | Board, floor, window state, the scroll truck           |
| `components/toys/`        | One toy per file, mapped in `index.ts`. The smaller works share `small.tsx` |
| `components/panes/`       | Window frame, head, All work, About, Resume, Contact, Find |
| `components/instruments/` | What can be operated inside a window                   |
| `components/figures/`     | Drawings that cannot be operated                       |
| `components/evidence/`    | Screenshots: details, rows, viewer                     |
| `components/Choice.tsx`   | Answers to choose from. The only thing that draws them |
| `components/Logo.tsx`     | The small mark beside the name                         |
| `brand/`                  | The logo and its source. The icons in `app/` come from here |
| `content/`                | About, resume, project MDX. See `docs/content.md`      |
| `resume/`                 | LaTeX source for `public/resume.pdf`                   |
| `lib/workspace/`          | Rules about windows and addresses, no React            |
| `lib/toys/road.ts`        | The road as numbers                                    |
| `lib/instruments/`        | The mechanisms' maths, no React                        |
| `lib/store/`              | Zustand stores                                         |
| `lib/boot.ts`             | The paint of the desk and the icon of the tab, before the first paint |
| `tests/`                  | Vitest tests                                           |
| `docs/`                   | Topic docs, the quality standard and its baseline      |
| `CLAUDE.md`               | This file. The only copy; there is no mirror           |

## Hard rules

1. **Do not** add Next.js server-only features: no route handlers, no `revalidate`, no middleware, no `fetch` at runtime to dynamic APIs.
2. **Do not** use `next/link` or `useRouter`. Links are plain `<a href>`; one handler on the desk opens them in a window and writes the history (`components/desk/useDesk.ts`). A router navigation would close the other windows.
3. **Do not** copy code or data from a Wira Utama repository. This repository is public. Their work appears by name and with simulated-data screenshots only.
4. **Do not** introduce new persisted localStorage keys outside the Zustand stores. Persistence keys are namespaced `aan:*`.
5. **Always** respect `prefers-reduced-motion`, in CSS or with `matchMedia` in JS. The resting state must be complete without motion.
6. **Never** let an illustration pass for the product. Every instrument and figure says in one line what it is.
7. **Do not** draw objects, and do not add gradients, shadows, gloss or outlines. Flat shapes in strokes, see `docs/design.md`.
8. **A truck with a name on its load** means "this opens". Nothing else may look like one. Answers to choose from share one dark field (`Choice`), and a black pill alone is a button.
9. **The resume template is the owner's.** Change its content, never its layout. See `docs/content.md`.

## Where things live (search hints)

- "Is this good enough" / "What is already known to be weak" → [`docs/quality-standard.md`](docs/quality-standard.md) and [`docs/quality-baseline.md`](docs/quality-baseline.md).
- "Why does it look like this" → [`docs/design.md`](docs/design.md). Read it before changing anything visible.
- "The logo and the icons" → [`docs/logo.md`](docs/logo.md).
- "How is it built" → [`docs/architecture.md`](docs/architecture.md).
- "The toys and the road" → [`docs/toys.md`](docs/toys.md).
- "What stands inside a window" → [`docs/windows.md`](docs/windows.md), and [`docs/instruments.md`](docs/instruments.md) for what can be operated.
- "Add or change a picture" → [`docs/evidence.md`](docs/evidence.md).
- "Add or edit a project" → [`docs/mdx-pipeline.md`](docs/mdx-pipeline.md).
- "Edit any prose" → [`docs/content.md`](docs/content.md). It owns the duplication map; read it before touching a word.
- "How to deploy" → [`docs/deployment.md`](docs/deployment.md).

## Things that bite

- Both stores use `skipHydration`. `StoreBoot` reads them after hydration, so the first render always matches the server. A component that reacts to stored state must also handle a store that hydrated before it mounted.
- The paint is read in two places, `lib/boot.ts` and `lib/store/settingsStore.ts`. Change both or neither. A new paint also needs its icon: `npm run gen:logo`.
- React adds a `<link>` of the metadata again when a script changed its `href` before the page came alive. What a script changes in the head has to be added by a script.
- The wide layout is defined once as `WIDE` in `lib/workspace/wide.ts`, and its opposite stands in four style sheets. Change all of them.
- `klee-one.woff2` holds only the Japanese characters the site uses. A new word needs a new subset.
- `COPYRIGHT_YEAR`, and `TODAY` and `END` in `lib/career.ts`, are constants. Never `new Date()` in anything that is rendered.
- `scripts/add-shots.mjs` rewrites `lib/shots.json`. Two runs at once lose an entry. `public/pieces/` and `lib/pieces.json` come from `scripts/build-og.mjs`, and a new piece shows only after another build.
- Files in `public/` are cached for a year without a hash. Rename a changed image. Everything in `public/` is published, so no private files there.
- Constants exported from a `"use client"` module cannot be used by a server component. Shared shapes live in `lib/`.

In CSS:

- Lightning CSS drops `translate` when the same rule also has `transform`.
- Tailwind's reset `img { height: auto }` beats the `height` attribute.
- `.board` has `isolation: isolate`. Any `z-index` outside it can cover the windows.
- `calc()` cannot contain `fr`. Equal columns need `minmax(0, 1fr)`.
- Lists inside an instrument inherit the marker, padding and width of the prose. Reset them.
- `.prose > :is(h2, section)` beats a single class.
- Bars in a flex row shrink when the number beside them does not fit, and then show a wrong length. Reserve the room for the number first.
- A `fieldset` with a visible `legend` paints its background from the middle of the legend. `Choice` is a `div` with a role for that reason.
- An image with `width: auto` and `height: auto` takes no room before it has loaded, whatever its attributes say. Give it a width and an `aspect-ratio`.
- The road ends at a fixed place, in strokes, and small text does not shrink below 15 px. What stands above the end has a height and shares what is left (`.small` in `desk.css`).
- The cab of a truck is a `path`. A rule for every `path` in a drawing with trucks on it hits their cabs too: write `svg > path`.
- `::after` paints over a positioned sibling that has no `z-index`.
- `scroll-snap-type` and the browser's own scrolling leave a focused item in a row cut off. `Screens.tsx` scrolls it in.
- An absolutely placed child makes its scroll container scroll unless something between them is `position: relative`.
- Neighbouring blocks of one colour show a hairline. Overlap them by a pixel.
- A longer `what` shows in five places: the desk, the road of a phone, All work, the head of the window and the link preview. Look at all of them, the head at 560 to 720 px as well.
- Anything scaled on hover next to an invisible `input` rises above it and ends the hover. Give the input `z-index: 1`.

In browsers:

- Positioned boxes snap to whole pixels. Draw what must meet as one path, and move toys with `translate`.
- `getPointAtLength` is slow on a long path. `Road.at()` in `lib/toys/road.ts` is not.
- Firefox counts sharp corners of a stroke in `getBoundingClientRect`. Toys use `stroke-linejoin: round`.
- WebKit shows the back of a flipped card. Hide it with `visibility` as well.
- Two radio groups with one `name` on a page are one group.
- Under reduced motion `animation-delay` has to go too. `app/globals.css` does it for everything.

## Test conventions

- Tests live in `tests/` with `.test.ts(x)` extension; Vitest config is `vitest.config.ts`.
- jsdom storage and `IntersectionObserver` are stubbed in [`tests/setup.ts`](tests/setup.ts).
- MDX cannot be imported in vitest. Read the files, or mock `@/components/panes/Body`.
- `getByText` reads no-break spaces as spaces. Compare `textContent` when they matter.
- `vi.restoreAllMocks()` also removes the `matchMedia` stub.
- Ported maths is held to the vectors of its source repository, in `tests/fixtures/`.

## Content conventions

- **The resume has two sources**, `content/resume.mdx` and `resume/resume.tex`. Change both, then `cd resume && make publish` (POSIX shell, not PowerShell). The PDF stays at two pages.
- `rank` orders the projects and decides their size: 1 to 5 on the first screen, 6 to 13 along the road, the rest as trucks. A test compares it with `components/desk/way.ts`.
- `stage` is `status` in at most 22 characters, written on the road above the window. Every work has a "My part" section. The generator checks the one, a test the other.
- One `accent` per work, everywhere it appears. The pages of the site have none.
- Apostrophes and quotation marks are typographic (’ “ ”). A test checks it.
- Regenerate **and commit** the three generated files after any frontmatter edit (`npm run gen:projects`).
- The frontmatter parser is a hand-rolled YAML subset: no comma inside a value of a list or link, one line per value, numeric-looking values become numbers.
- `SITE_DESCRIPTION` in `lib/site-config.ts` is capped at 160 characters.

## Build invariants (verify after every change)

- `npm run lint` is clean.
- `npm run typecheck` is clean.
- `npm run test` passes.
- `npm run build` succeeds. First Load JS for `/` is **129 kB** as of 2026-12-31 (measured, not estimated): 103 kB are Next.js and React, 26 kB the desk with its toys. Treat **130 kB** as the soft ceiling. Any regression beyond that needs an explicit justification or new dynamic-import boundary.
- For a significant change, the built site has been reviewed in a browser against the matrix in [`docs/quality-standard.md`](docs/quality-standard.md#review-matrix). The checks above prove that it runs, not that it is good.
- **This is the only place the First Load JS ceiling lives.** Other files used to carry their own and drifted. If you change it, change it here and nowhere else.

## Doc discipline

Each phase MUST end with:

1. A new or updated `docs/<topic>.md` describing the modules added.
2. An update to this file with any new conventions, gotchas, or commands.
3. For a significant change, an update to [`docs/quality-baseline.md`](docs/quality-baseline.md) when a gap closes, a new one opens or a score moves, and a decision-log entry in [`docs/quality-standard.md`](docs/quality-standard.md#decision-log) for any choice a later reader would question.

This file is **cumulative**: append rather than rewrite, unless a previous rule is genuinely obsolete.

There is exactly one copy of this file. It moved into the repository on 2026-12-30 together with `docs/`; before that, both sat one level up with no version history. A byte-identical `.github/copilot-instructions.md` existed until 2026-07-31 with no rule tying the two together. Do not reintroduce a mirror, and keep private notes out of this repository's docs.

## Two Communication Modes

### Planning and Design
- Use multiple clarifying question rounds before finalizing.
- Read surrounding files to catch cross-file inconsistencies.
- Surface risks, creative alternatives, and edge cases proactively.
- Don't rush to close the planning session.

### Implementation
- Think deeply; communicate the conclusion, not the process.
- Report key findings, risks, and chosen approach only.
- Surface alternatives only when they materially affect the outcome.
- Do not narrate investigation steps or explain obvious conclusions.

## Tool Usage
- Grep before Read when locating symbols or patterns.
- Prefer parallel over sequential tool calls when independent.
- Do not re-read files already present in context.

## Engineering and Design Standards

[`docs/quality-standard.md`](docs/quality-standard.md) owns these: sections 1 to 4 and 16 for design, 5 to 9 for the experience, 10 to 13 for the system and the engineering. Only what is specific to this repo stays here:

- Evaluate alternatives before committing to one, and consider module boundaries before implementing.
- Consider edge cases, failure modes, testing and security impacts when relevant.
- Prefer solutions that simplify the system over time.
- Text on a work's colour uses `inkOn()` or `rigStyle()` from `lib/work-colors.ts`. Text on ink uses `--on`.
- The use of em-dashes and emojis is strictly prohibited. This covers **everything in the repo**: site content, source comments, `docs/*.md`, and this file. En-dashes and arrows (`→`, `↑`, `↓`, `↔`) are fine and used deliberately as notation. Reach for a comma, a colon, or a second sentence instead.

## Refactoring
- You may modify any part of the codebase when necessary.
- Aggressive refactoring is permitted to produce a materially better design.
- Do not preserve poor abstractions for backward compatibility.
- Explain major structural changes before making them.
