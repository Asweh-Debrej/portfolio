# Windows

How a work is told inside its window. [`design.md`](design.md) owns the look of the desk, [`content.md`](content.md) owns the words, and this file owns what stands between the title and the last truck.

Two pages show what is meant: `content/projects/wira-truckscale.mdx` and `content/projects/ritase.mdx`.

## The frame, which every work shares

| Part | What it is | Where |
| --- | --- | --- |
| Strip | A piece of the road with the truck of the work as its grip, its `stage` written on it, fill and close | `components/panes/Pane.tsx` |
| Head | The name and `what`, in the full colour of the work. On a phone the `stage` stands under them | `components/panes/Body.tsx`, from the frontmatter |
| Model | An instrument, or the best picture. It belongs to the head and has no gap above it. Where the name stands beside it is decided per work | the first element of the MDX file, `app/heads.css` |
| `<Intro />` | One sentence, status, my role, links. The first thing to read, after the first thing to see | `components/panes/Intro.tsx`, from the frontmatter |
| Paper | White with some of the colour in it: 42% of a light colour, 15% of a strong one, and at most 20% at night. Black works are black all through, pages of the site are plain (`data-paper`) | `--page`, `lib/work-colors.ts` |
| Foot | Related works as trucks, and one truck that leads to me | `components/panes/article.tsx`, `WriteToMe` in `Rig.tsx` |
| Phone bar | The way home, and the three pages of the site one is not on | `components/desk/Floor.tsx` |

One colour per work, everywhere it appears. Inside an instrument the colours are that one, black and white, and yellow for the one thing that is chosen or lit. Red is an alarm, unless red is the colour of the work.

## The parts between the text

| Component | For |
| --- | --- |
| `<Band>` | Something to operate, in the full colour from edge to edge. It contains its own `##` heading. Never two in a row, and never for a picture |
| `<Beside figure={...}>` | Text with one narrow thing at its side. In a narrow window that comes below. `flip` puts it on the other side |
| `<Detail>` | One piece of a real screen, about as large as in the program, showing only what the text is about |
| `<Screens>` | Whole screens in one row that is pushed aside, near the end, under "All screens". Almost as wide as the window, so that they can be read. They open large, and one can leaf through them |

Two works carry a frame of their own through the text: `Route` lays a road from one part to the next with a truck that keeps up with the reader (Ritase), `Register` turns the parts into the pages of a card index (TanoshiGo). Neither is for another work.

All work gives every work a lane in its own colour with its toy standing on the lower
edge (`components/panes/AllWork.tsx`). The toys there are pictures, made together with
the link previews, see [evidence.md](./evidence.md#pieces-of-the-site).

A detail is cut from the raw capture with a list for `scripts/add-shots.mjs`. The rules for the cut:

- It shows what the caption talks about and nothing else, and it can be read. Its natural size is half its pixels, and it is never shown larger than 1.15 times that.
- No line of text and no control is cut in half. The edge of a wide field may run out of the picture.
- When a phone would shrink it below about 0.8 of its size, it gets a second, narrower cut under `phone`. The caption has to fit both.
- No open menus, keyboard hints, cursors or test controls.

## A page of its own

Every work gets its own order and one thing that no other page has. If the page would still make sense after changing the name and the colour, it is not finished.

- Begin with what the work is for. Mechanisms and decisions come after that.
- A large work has one idea that carries the page from top to bottom: the road in Ritase, one blue scale in TruckScale. A small work has one instrument or one picture, and short text.
- What can be tried stands before what is only told. The first control is in view without scrolling at 1366 by 640 and on a phone.
- Text columns are at most 36em. Pictures may be wider than the text, not narrower than they need to be to be read.
- A figure on black goes from edge to edge: `max-width: none` and a negative margin of `--pad`. One per page at most.
- Leave out a section rather than fill it. A small work is done in two or three screens.
- Every work has a section "My part": what I did, who else worked on it, what AI helped with. A test looks for it.

## Words

- Headings are plain noun phrases that name what follows: "The printed ticket", "Rules against false weights". No slogans, no questions, no numbers at the beginning, and hardly ever What, How, Why or Where.
- Short sentences in ordinary English. No em dash, no "not X but Y", no lists of three for the rhythm, no metaphors, no sentence that comments on the page itself.
- Normal technical words are fine where they are the right ones, explained once if a client would stumble over them.
- A limitation is said once, where it matters. "Simulated data" stands under "All screens" and nowhere else, unless a picture could be mistaken for a real case.
- The part of AI is said once, as "AI agents write much of the code; I decide ..." or, for older works, in the words that are true for them.
- Indonesian words that can be read in a picture and matter are translated in its caption: “Saran”, a suggestion.
- Curly quotation marks and apostrophes. A date and its month stay together with a no-break space where a line could end.

## Instruments

- The state lives in `remember("name", first)`, so it survives closing the window. A changed shape gets a new name.
- One main button that keeps its place while its label changes. Focus never falls out of the instrument.
- It plays once, when it is first well in sight (`useFirstSight`), and never under reduced motion. At rest it is complete.
- **Answers to choose from lie on one dark field, and the chosen one is yellow**: `components/Choice.tsx`, for one answer or several. A black pill or round that stands alone is a button that does something. Do not mix the two. The control that leads is 44 to 48 px high.
- Texts that take turns stand in `.stacked`, so nothing below them jumps.
- Every instrument says in one line what it is: a simulation, a simplified rule, made-up numbers.
- Numbers in the text and in the instrument come from the same constant.

## Small and low screens

- The style sheets ask the window for its width with container queries (`cqi`), not the screen. The usual window is about 830 px wide at 1440, 580 at 1024, and a phone is 390.
- Under 760 px of height the facts stand beside the sentence, so that the first control stays in view.
- What the keyboard reaches must not end up behind the floor: `scroll-padding` on the page takes care of it. In a row that is pushed aside it has to come in whole, and `Screens.tsx` does that itself.
- `ul`, `ol` and `li` inside an instrument inherit the lists of the text. Reset the marker, the padding and the `max-width`, or use `div role="list"`.

- `--subs` in `pane.css` says on how many lines `what` stands, and the first thing in the window places itself by it. A head that lets `what` wrap sets `--subs: 2` and a `max-width` in the same rule.

## Looking at the result

Look at every page in the built site at 1440x900, 1366x640, 1024x768, 768x1024, 390x844 and 320 wide, in the yellow and the night paint, and press everything once with the mouse and once with the keyboard. Then name the weakest part and fix it.
