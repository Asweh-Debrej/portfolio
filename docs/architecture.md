# Architecture

> The entry point for anyone working on this codebase. Read this first, then
> [design.md](./design.md) for the idea and the topic docs for detail.

## In short

A static Next.js 15 site. Every address is a complete HTML document with all of
its content in it, and can be read without JavaScript. With JavaScript, the same
document is a desk on which works open as windows without a page load. There is no
runtime request and nothing to run on a server.

| Concern | Choice | Why |
| --- | --- | --- |
| Build | `output: "export"` | `out/` runs on any static host |
| Styling | Tailwind v4 for tokens and reset, plus one style sheet per part | The parts share a unit, not utility classes |
| State | Zustand with `persist` | Two small stores |
| Windows | Plain functions and the browser's own history | Testable, and Back just works |
| Content | MDX, one lazy chunk per article | A page ships what it shows |
| Motion | CSS, the Web Animations API and one spring | No animation library |
| Tests | Vitest, Testing Library, jsdom | |

## Folder map

```
app/
  page.tsx, projects/, about/, resume/, contact/   one <Desk> each, with metadata
  layout.tsx        fonts, metadata, boot script
  globals.css       tokens, paints, base
  desk.css          the first screen, the road, the floor
  toys.css          the toys
  pane.css          windows, All work, Contact, the foot of a page, choices
  heads.css         where the name of each work stands beside its model
  prose.css         text and evidence inside a window
  instruments.css, figures.css, profile.css
components/
  desk/             board, floor, window state, the scroll truck
  toys/             one toy per file, mapped in index.ts
  panes/            window frame, its head, the four pages of the site, Find
  instruments/      what can be operated inside a window
  figures/          drawings that cannot
  evidence/         screenshots: a detail, a row of whole screens, the viewer
  Choice.tsx        answers to choose from, wherever there are any
  Logo.tsx          the small mark beside the name
  profile/          parts of About and Resume
content/            see content.md
lib/
  workspace/        rules about windows and addresses, no React, no browser
  toys/road.ts      the road as numbers
  instruments/      the maths of the mechanisms, no React
  store/            settings, and what the visitor did in each mechanism
  boot.ts           what runs before the first paint
  works.generated.ts, projects.generated.ts
brand/              the logo, and the source of the icons in app/. Not part of the site
scripts/            generators for the lists, the pictures, the icons and the link previews
```

Topic docs: [toys.md](./toys.md), [windows.md](./windows.md),
[instruments.md](./instruments.md), [evidence.md](./evidence.md),
[mdx-pipeline.md](./mdx-pipeline.md), [content.md](./content.md),
[logo.md](./logo.md), [deployment.md](./deployment.md).

## Addresses and windows

Every page renders `<Desk open="...">`: the board, the floor, and at most one open
window. That is the document a search engine and a visitor without scripts get.

After hydration `components/desk/useDesk.ts` takes over:

- **One click handler** on the desk looks at every plain click on a link inside the
  site and opens the place in a window. Links stay ordinary `<a href>`, so a middle
  click, a modifier key and "copy link" do what they always do. Do not use
  `next/link` or `useRouter`: they would navigate away from the open windows.
- **Opening pushes** a history entry with the panes in `history.state`, and the
  panes before it. Moving, sizing, folding and bringing to front only replace it.
  Closing goes back when the previous entry is exactly the result, so no dead
  entries are left behind.
- `popstate` applies the saved panes, and keeps the places and sizes that windows
  have now. A reload restores them.
- The rules themselves (`open`, `close`, `tile`, `toggleFill`, `clamp`, `restore`)
  are pure functions in `lib/workspace/panes.ts` with tests in
  `tests/workspace.test.ts`.

Focus goes to the title when a window opens. When it closes, focus returns to what
opened it, or to the window that is then in front. Escape closes the front window,
except from inside a `<dialog>`, which closes first. While the keyboard is on the
board, the windows wait behind the floor, because a focused thing must be visible.

An article is a lazy import from `components/panes/bodies.generated.tsx`. Hovering,
focusing or touching a link fetches it, so a click finds it ready.

### Making room

On a wide screen the first screen is measured once (`useRoom.ts`), and whatever an
open window would cover steps aside. Only `[data-room]` elements take part, and a
`data-loose` part of a drawing does not count. The server renders the usual result,
so a page that arrives with a window does not move.

## State

| Key | Holds | Written by |
| --- | --- | --- |
| `aan:settings` | `paint`, or `null` for the system's | `settingsStore` |
| `aan:instruments` | What the visitor did in each mechanism | `instrumentStore`, through `remember()` |

Both use `skipHydration`, and `StoreBoot` reads them after hydration, so the first
render always equals the server's. `lib/boot.ts` reads `aan:settings` before the
first paint. **It and `settingsStore.ts` have to agree.** `aan:windows` belonged to
an older version, and `StoreBoot` deletes it.

Open windows are not in a store. They belong to the history entry.

## Rules that come from the static export

- No route handlers, middleware, `revalidate` or runtime `fetch`.
- Nothing rendered may depend on the clock. `COPYRIGHT_YEAR` in
  `lib/site-config.ts` and `TODAY` in `lib/career.ts` are constants, moved by hand.
- Node built-ins only in `scripts/`, tests and build-time functions.
- No requests to other origins. Fonts and images are in the repository.
- Contact has no server to send to. "Open email draft" opens the visitor's mail program with
  the text in it, and the address stands beside it with a copy button.

## Server and client

`Board.tsx` is rendered on the server and sends its road to the browser as numbers
(`from`, `stretches`), never as functions. Constants that both sides need live in a
file without `"use client"`, such as `lib/toys/road.ts`: exported from a client
module they arrive on the server as references.

## Build

```bash
npm run dev          # never together with a build, they share .next
npm run lint
npm run typecheck
npm run test
npm run build        # writes out/
npx serve out        # review this, not the dev server
```

See [deployment.md](./deployment.md) for hosting.
