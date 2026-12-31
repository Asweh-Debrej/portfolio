# Design

> The idea behind the site, the decisions that follow from it, and where each one
> lives in the code. Read it before changing anything a visitor sees. The bar is
> [quality-standard.md](./quality-standard.md).

## The idea: one road, and works that run

The site is a desk with one road on it. The road carries the trucks of one work,
bends into the shape the next one needs (a ring of twenty-four hours, the five
lanes of a week, an arch from degree 1 to 100) and ends at "Write to me". Beside
it stands every work as a small toy that really runs: a scale that settles on a
number, an arm that follows the pointer, a report that comes back when one
attachment is refused.

It comes from the owner's work, a good part of which is about trucks,
weighbridges and machines that have to do what a screen says. With another name
on it, it would stop making sense.

A toy is not a picture of a thing. It is the shortest demonstration of what the
work does, in flat shapes. **Do not draw objects.** Earlier versions tried drawn
models, silhouettes and tone bands, and every one of them looked cheap.

**The test for anything new:** does it show how something works, or does it only
decorate? Decoration needs a better reason than looking good.

## Rules that hold everywhere

1. **A toy plays, a name opens.** The shape is a button that does something where
   it stands. The name above it is a link.
2. **A truck with a name on its load means: this opens.** It is the only sign for
   it, on the desk, on the floor, in lists and at the end of a page. Nothing else
   may look like a truck with a name (`components/panes/Rig.tsx`). The two trucks of the
   logo carry no name and have the colour of the text beside them ([logo.md](./logo.md)).
3. **One colour per work, everywhere.** A toy uses the colour of its work, black
   and white, and yellow for the one thing that is chosen or lit. Red is an alarm,
   unless red is the colour of the work.
4. **Pages of the site have no colour of their own.** All work, About, Resume and
   Contact are plain paper. The colour on All work belongs to the works.
5. **The yellow truck is the visitor.** It drives as far as the page is scrolled
   (`components/desk/Rider.tsx`), carries the message on Contact and stands at
   "Write to me".
6. **The order in the document is the order along the road.**
7. **Choices and buttons look different.** Answers to choose from share one dark
   field, and the chosen one is yellow. A black pill on its own does something.
8. **First the model, then the words.** A window opens with the name and something
   that runs. What it is, where it stands and what I did come right after it, and
   the status is written on the road above all of it.

## One stroke

Letters, road, arm and floor share one thickness. It is `--t`, the unit of the
whole desk: every toy is drawn and placed in strokes, so everything grows and
shrinks together. `app/globals.css` defines it for the wide and the stacked
layout. All ends are round. No outlines, shadows, gradients, gloss or
transparency.

Browsers put positioned boxes on whole pixels, so two pieces that should meet are
drawn as one path (`lib/toys/road.ts`), and a toy that has to touch the road is
moved with `translate`.

## Colour

| Token | Role |
| --- | --- |
| `--field`, `--ink`, `--on` | The desk, what draws on it, and writing on ink |
| `--paper`, `--red`, `--blue`, `--green`, `--pink`, `--mint`, `--sky`, `--orange` | Toys on the desk |
| `--sheet`, `--page-ink`, `--page-mute`, `--page-line`, `--page-well` | Paper inside a window |
| `--pane`, `--pane-ink`, `--tint` | The colour of the open work, set by `Pane.tsx` |

- The visitor paints the desk: yellow, pink, sky, mint or night. Night is what a
  system that asks for dark gets. When the paint equals a toy's colour, that
  colour becomes yellow, so nothing disappears.
- `lib/work-colors.ts` picks the ink for an accent. `tests/content.test.ts` checks
  every accent.
- Inside an instrument use fixed colours, because the head of a window keeps its
  colour in every paint. On paper use the `--page-*` tokens.

## Type

National Park, self-hosted, one variable file with weights 400 to 800. Its strokes
end round, like the road. There is no second Latin family. Klee One appears only
where the site writes Japanese, and the file holds just the characters it needs:
**a new Japanese word needs a new subset**. Both licences are in `app/fonts/`.

The title of a window fills its line: `emsOf()` in `lib/workspace/title.ts` says
how long a name is, and the style sheet divides.

## Two layouts

`WIDE` in `lib/workspace/wide.ts` is the only definition: at least 1000 by 560 and
not taller than wide. The style sheets use its opposite. Change them together.

- **Wide:** the first screen holds the name, one sentence and the five main works
  without scrolling. A work opens as a window, and the first screen makes room for
  it (`useRoom.ts`).
- **Stacked:** the same road, bent for one column. A work opens as the whole page,
  with the same strip and the same floor.

Both come from one document. Nothing is hidden on a phone except what has no use
there (Find, side by side, the grip). The paint pots stand on the floor of the wide
layout and at the end of the road on a phone, never twice.

## Motion

- Motion has a cause and a result: a press, a drag, a scroll, or the one time a toy
  shows itself when it first comes into view. Nothing loops.
- The last frame equals the state at rest. Things only scale evenly.
- A window grows out of the truck that opened it. Works drive to their new place
  when All work is sorted.
- Under `prefers-reduced-motion` everything is at its result at once, and nothing
  plays by itself.

## Words

- Plain, specific, first person. Say what a thing does before what it is made of.
- A heading names what follows ("The printed ticket"). It is not a claim, a
  question or a slogan, and it does not begin with a number.
- No em-dash, no emoji, no "not X but Y", no groups of three for the rhythm, no
  sentence that comments on the page itself, and no explanation of the interface.
  The one line that says how the desk works is on the first screen.
- Apostrophes and quotation marks are typographic. Names, dates and measures stay
  on one line: `scripts/keep-together.mjs` does it for MDX, code uses `\u00a0`.

[windows.md](./windows.md) continues with what stands inside a window, and
[content.md](./content.md) with what may be said.
