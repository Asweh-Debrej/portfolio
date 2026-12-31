# Toys and the road

> What stands on the desk, where its numbers come from, and how to add to it.
> The rules about colour and shape are in [design.md](./design.md).

## The toys

| Work | Toy | A press | Where the numbers come from |
| --- | --- | --- | --- |
| Ritase | `Road` | Every truck drives on a quarter of a lap | Drawn |
| TanoshiGo | `Cards` | Turns the top card, then puts it away | Words of the beginner course |
| Wira TruckScale | `Scale` | Weighs the truck full, empty, and shows the net load | The simulated day in the screenshots |
| SPBE Toolkit | `Coins` | Adds a level to one of six areas, and the level of all of them follows | The staging rule, `lib/instruments/staging.ts` |
| Robotic arm | `Arm` | Follows the pointer | The lab arm's lengths and limits, `lib/instruments/arm.ts` |
| Heavy equipment | `Shift` | Drives on to the next change of the day | Made up |
| Vengeance Strength | `Barbell` | Loads the bar, lifts it, strips it | Real plate weights and colours |
| Master's thesis | `Thesis` | Moves four ratings from judgement to checklist | Indicator 4 in the appendix of the thesis |
| Juragan Properti | `Drivers` | Swaps the price class | Feature importance in the paper, `lib/instruments/housing.ts` |
| Asisten Akademik | `Week` | Moves a class out of a clash | Made up |
| In-Jabar | `Report` | Rejects one attachment, and the report goes back | The rule of the prototype |
| Elephant robot | `Rings` | Throws a ring at the next pole | Pole heights of the contest, drawn |
| Paragon Planner | `Degrees` | Goes to another degree and its price | The planner's own results, `lib/instruments/paragon.ts` |

The seven works under "Other projects" have small toys with two or three states. All of
them are the same button, `Steps.tsx`, around a drawing from `small.tsx`:

| Work | A press | Where it comes from |
| --- | --- | --- |
| IHCD | One training counts for three competencies, or for one | The data model of the prototype |
| MindVerse XR | Joins two ideas, or takes the line away | Drawn |
| Lakshana | The light moves on to the next of three doors | Drawn |
| Cryptography | Turns three wheels to the next letter of the key, and back | `lib/instruments/vigenere.ts` |
| Aan Converter | A PNG goes in and a WebP comes out | Two of the app's formats |
| Limitless Poms | Lifts the limit off the levels of a boon | `lib/instruments/pom.ts` |
| Pixel Range | Changes the shape of a range from a square to a diamond | The tool's two shapes |

On the desk a name stands above its small toy, on a phone beside it. The road below them
ends at a fixed place (`end` in `way.ts`), so the list has a height in strokes and the
space between its rows gives way when names take a second line. The arm serves
the coin board: a press on a column sends it there with a coin
(`components/toys/armLink.ts`, the one place where two toys know each other).

## The truck

One truck from above, everywhere. In hundredths of a stroke: a load of 88 by 56 with
corners of 8, a gap of 8, and a cab of 36 by 48 whose nose is an ellipse of 16 by 20. The
round nose and the narrower cab say which way it drives. `Truck` in `kit.tsx` draws it,
and the logo is made of two ([logo.md](./logo.md)).

Four places draw their own, because their size follows the words or the weight. Change
them together: `.rig` and `.truck` in `desk.css`, `.mail-truck` in `pane.css`, where the
nose is flatter because the cab is so high, and the large truck in `Weighing.tsx`.

The cab is a `path`. A rule for every `path` in a drawing also hits the trucks on it, so
name the road: `svg > path`.

## Rules for a toy

- Flat shapes in strokes (`--t`). `kit.tsx` has the parts: `Drawing`, `Truck`,
  `Digger`, `Mark`, `tween`, `t()`, `n()`.
- It is a real `button` or group of buttons whose accessible name says what a press
  will do. The drawing is hidden from assistive technology.
- `say("...")` puts a few words under the name, and announces them. It is silent
  when the toy played by itself.
- A toy that only goes from one state to the next is a `Steps` with a drawing made on the
  server. The style sheet moves it by `data-step`, so it costs next to no script.
- `data-play` marks the button that shows the toy once when it first comes into
  view (`data-play="2"` presses twice). `Cell.tsx` does this, not the toy, and never
  under reduced motion. A visitor who presses first is left alone.
- At rest it is complete, and it looks the same from the server.
- `[data-loose]` marks parts that drive away, so that they do not count when the
  first screen makes room.
- Red only for what is wrong, unless red is the work's colour.

`stroke-linejoin: round` is set for every toy: Firefox counts the sharp corners of a
stroke when it measures.

## The road

`lib/toys/road.ts` describes a road as a driver would: `10` is straight on for ten
strokes, `[1.5, 90]` is a bend with that radius and that many degrees, clockwise when
positive. From that it works out the path, the length and `at(distance)`, on the
server as well, where no SVG can be asked.

- `cut(road, from, to)` takes a piece of it.
- `markings(road, covered)` lays whole markings between everything that covers them.
- `ringAt`, `weekAt` and `archAt` are the pieces that a toy is made of. They are drawn
  in one path with the road, because two lines that only touch leave a step.

`components/desk/way.ts` lays the road for both layouts and places every work beside
it. The order of `STOPS` is the order in the document and has to follow `rank`; a test
compares them.

`Rider` drives along the same description. It never asks the browser for a point:
`getPointAtLength` on a road this long took half a second on a slow machine.

## Moving a work

1. `rank` in the frontmatter decides the size: 1 to 5 stand on the first screen, 6 to
   13 along the road, the rest are smaller works (`WEIGHTS` in `lib/projects.ts`).
2. Give it a toy in `components/toys/index.ts`, and a place in `way.ts` for both
   layouts. A smaller work gets an entry in `components/toys/small.tsx` instead, and its
   place follows from its rank. A name stands above its toy, and the road never runs between the two.
3. Draw its link preview and its piece for All work
   ([evidence.md](./evidence.md#pieces-of-the-site)).
4. Look at the desk at every size from 320 to 2560 wide. No name may touch the road, a
   toy or another name, and no name may be wider than its truck.
