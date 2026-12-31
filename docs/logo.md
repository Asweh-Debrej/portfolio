# Logo

> Two trucks that pass each other on a road, seen from above: the truck of the desk,
> twice. This file owns its construction, its versions and how to use them. The files are
> in [`brand/`](../brand/).

## What it says

The site is one road with trucks on it ([design.md](./design.md)), and a name on a truck
opens a work. The logo is the smallest piece of that road which is still a road: two
lanes, traffic in both directions. The upper truck drives to the right and the lower one
to the left, which is right for Indonesia, where traffic keeps to the left.

It is flat, in one colour, and reads the same as a silhouette.

## Versions

| File | For |
| --- | --- |
| `mark.svg` | The mark alone, from 28 px high |
| `mark-small.svg` | The mark below 28 px, from 12 px high |
| `lockup.svg` | Mark and name in one line. The first choice where a logo is asked for |
| `lockup-stacked.svg` | Mark above name, for narrow or centred places |
| `icon.svg` | The icon in a browser tab, rounded, with the small mark |
| `app-icon.svg`, `app-icon.png` | A full square for phones and profile pictures. The corners are cut by whoever shows it, also to a circle |
| `ink/`, `white/`, `yellow/` | The first four in a fixed colour, for places that cannot set one |
| `asweh.vectorcraft` | The source of all of them |

The first four use `currentColor`, so on a page they take the colour of the text around
them.

## Construction

The mark is 160 wide and 134 high.

| Part | Mark | Small mark |
| --- | --- | --- |
| Load | 88 × 56 | 77 × 55 |
| Gap between load and cab | 8 | 11 |
| Cab | 36 × 48, 4 lower than the load on both sides | 44 × 47 |
| Corners of the load, and the back of the cab | 8 | 9 |
| Nose, an ellipse | 16 along the truck, 20 across | 20 and 22 |
| Between the lanes | 22 | 22 |
| The lower truck stands back by | 28 | 22 |
| Markings | Four, 25 × 6, with 20 between them | None |

- **The gap is much narrower than the lane.** That keeps a cab with its load, instead of
  four loose blocks.
- **The lanes are shifted.** Flush, the mark was a square of four blocks, the sign many
  programs use for a dashboard.
- **The small mark is a drawing of its own.** The markings would be a grey line at that
  size. One unit of eleven is one pixel in the icon at 16 px, so every straight edge
  falls on a pixel there, and at 32 and 48 px.
- In the lockup the mark stands on the baseline and is as high as the letter "h". The
  name is National Park at weight 800, 0.02em closer, turned into outlines.

## Colour

| | Value | On |
| --- | --- | --- |
| Ink | `#16130c` | Yellow, white and other light grounds. 12.6 to 1 on yellow |
| Yellow | `#ffd01f` | Ink and other dark grounds |
| White | `#ffffff` | Dark grounds and photos. 18.5 to 1 on ink |

Yellow on white is 1.5 to 1. Do not use it. When in doubt, use ink on yellow.

## Room and size

- Keep the height of one load free on every side, which is 0.42 of the height of the mark.
- The lockup stays at 28 px high or more, about 240 px wide. For less, put the small mark
  beside real text, as the bottom bar does.

## Do not

- Turn it by a quarter, because the road runs from side to side, or mirror it, because then
  the trucks drive on the wrong side.
- Give the trucks two colours, a gradient, a shadow or an outline.
- Write a name on the load. A truck with a name means that it opens something.
- Set `mark.svg` under 28 px or `mark-small.svg` large.

## On the site

- `components/Logo.tsx` is the small mark, in the bottom bar beside the name. It is hidden
  from assistive technology, because the name says the same. Under 350 px, and under an
  open page on a phone, it makes room for the words.
- The icon of the tab has the colour of the desk: `public/icon-<paint>.svg`, one for each
  paint, ink on the colour and yellow on ink at night. `lib/boot.ts` puts it into the page
  and `applyPaint` changes its address. There may be only one: of two, Chrome takes the
  first and Firefox the last. It is not in `app/`, because an icon from there belongs to
  React, which adds it again when a script has changed it.
- `app/favicon.ico` and `app/apple-icon.png` stay yellow. The first is for browsers without
  SVG icons, for search engines and for a page without scripts, the second for a phone's
  home screen.
- All of these come from `brand/`. They have no hash in their names and are cached for a
  year, so a new drawing needs new names in `build-logo.mjs`, `boot.ts` and
  `settingsStore.ts`.
- `tests/logo.test.tsx` keeps the copies equal to the drawings.

## Change it

1. Open `brand/asweh.vectorcraft` in VectorCraft. It has one artboard for each version and
   colour. Export the artboards as SVG.
2. In `brand/`, keep `viewBox`, the paths and `currentColor`. Leave out layers, names and
   the size.
3. `npm run gen:logo` writes the colours and the icons.
4. Copy the path of `mark-small.svg` into `components/Logo.tsx`. The test says when they
   differ.
5. `npm run build && npm run gen:og default`, because the bottom bar is in the link preview.

## What is weak

- Under 28 px the markings are gone, and a visitor who does not know the site may see four
  blocks or a dashboard before two trucks.
- No search for similar trademarks was done.
