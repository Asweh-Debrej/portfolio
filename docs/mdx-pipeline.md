# MDX pipeline

> How a file in `content/` becomes a page.

`about.mdx` and `resume.mdx` are imported by their pages. Projects go through a
generator, which gives them an order, types and validation.

## Project frontmatter

Copy `content/projects/_template.mdx`. Every field is required unless it says otherwise.

| Field | What it is | Where it shows |
| --- | --- | --- |
| `title` | Full name | Browser tab, search results |
| `name` | Short name, as on the truck | Desk, lists, head of the window |
| `slug` | Same as the filename | The address |
| `rank` | Unique, lowest first | Order and size on the desk, see [toys.md](./toys.md#moving-a-work) |
| `year` | Last year of real work on it | After the role |
| `accent` | `#rrggbb`, lowercase. One of the site's colours | Everywhere the work appears |
| `what` | Two to five words | Under the name |
| `lead` | One or two sentences: what it is, for whom | First sentence after the model, through `<Intro />` |
| `stage` | The status in up to 22 characters | On the road above the window, under the name on a phone |
| `status` | Where it stands, in one honest line | `<Intro />`, All work |
| `role` | What the owner was | `<Intro />`, All work |
| `part` | `On my own`, `Leading a team` or `In a team` | Sorting All work |
| `audience` | `Companies`, `Government`, `Learners`, `Research`, `Players` or `Everyone` | Sorting All work |
| `summary` | One sentence, up to 165 characters | Search results, link previews |
| `relation`, `related` | A few words, and the slugs they lead to | The foot of the page |
| `tags` | Lowercase words | Metadata only |
| `stack` | Optional. Leave it out when it says nothing | "Built with", at the end |
| `links` | Optional | `<Intro />` |

`scripts/build-projects-index.mjs` checks every file and writes three:

- `lib/projects.generated.ts`, everything, for pages and All work;
- `lib/works.generated.ts`, what the desk needs on every page;
- `components/panes/bodies.generated.tsx`, the articles as lazy imports.

It runs before `dev`, `build`, `typecheck` and `test`. **Commit the generated files.**

## Writing the body

[windows.md](./windows.md) says how a page is built. For the file itself:

- Start with the instrument or the picture, imported at the top, then `<Intro />`.
  Headings start at `##`.
- "## My part" is required. It says what others did too.
- `Intro`, `Band`, `Beside`, `Detail` and `Screens` need no import.
- "Built with", the related works and "Write to me" are added by
  `components/panes/article.tsx`.
- `scripts/keep-together.mjs` puts no-break spaces into names, dates and measures. Add
  a name there when it breaks badly.
- Link only what a visitor can open. A private repository is a 404 to everyone else, so
  open each link signed out before adding it.

## Adding a project

1. Copy the template, fill it in, pick an unused `rank`.
2. Add pictures as in [evidence.md](./evidence.md#adding-one).
3. `npm run build`, then `node scripts/build-og.mjs <slug>` for the link preview and the
   piece in All work. The script has a table that says which part of the window goes on
   it. Build again afterwards.
4. `npm run test`. It checks links, pictures, colours, lengths and words.

## Gotchas

The frontmatter parser is a small subset of YAML, not a full parser:

- No comma inside a value of a list or a link. The parser splits on it. Commas in
  ordinary text are fine.
- Everything on one line. No block scalars.
- A value that looks like a number becomes a number.
- Inside the MDX, `meta` is the raw frontmatter without defaults.

Vitest cannot import MDX. Tests that need projects read the files themselves.
