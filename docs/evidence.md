# Evidence

> Screenshots and other proof: how a picture gets onto the site, how it is shown, and
> what it has to say about itself.

## What a picture may show

- The version that is current, or the last one, of the real program. A picture older
  than the last visible change is taken again.
- **Data that may be public.** Work for Wira Utama with simulated data only. No names,
  numbers or faces of people who have not agreed, no client documents, no server
  addresses.
- A person looks at every picture at full size before it is committed.
- No generated pictures, no mockups, nothing retouched. Cutting is fine.

Two files record this. `lib/shots.json` holds the sizes, and `content/shots.json` holds
the program and version, the date, and the kind of data: `simulated`, `sample`, `test`
or `real`. The viewer shows them, and a test fails for a picture without them.

## Adding one

The raw captures and their lists stay outside the repository.

```bash
node scripts/add-shots.mjs path/to/list.json
```

```json
{ "from": "ritase/layar/01-peta.png", "name": "ritase-map-0557",
  "app": "Ritase, 18 Dec 2026", "taken": "2026-12-30", "data": "simulated",
  "width": 1600, "crop": [0, 0, 1600, 1000], "phone": [200, 0, 760, 900] }
```

It writes `public/work/<name>.webp`, a `-half` version, and `-phone` when there is a
second cut (`phoneFrom` takes it from another capture). **A changed picture needs a new
name** once the site is out: browsers keep the old one for a year.

Never run it twice at the same time. Both runs write `lib/shots.json`, and one of them
loses what it added.

## Pieces of the site

`npm run gen:og` photographs the built site. For every work it writes the link preview to
`public/og/`, and the toy or a part of the instrument, cut out, to `public/pieces/` for
All work. Their names hold a hash, and `lib/pieces.json` says which one is current. They
are pictures of this site, not of the work, so they need no entry in `content/shots.json`.
Run it after a change to a name, to `what`, a colour, a toy or an opening instrument, then
build again. With slugs behind it, it draws only those, and several runs with different
slugs may go side by side.

Look at every preview afterwards. `what` stands on two lines where one would run into the
picture, and nothing else on the site shows whether that worked. Another version of the
browser gives every piece a new name although nothing in it has changed. When only words
changed, put the old `public/pieces/` and `lib/pieces.json` back.

## Showing one

| Component | For |
| --- | --- |
| `<Detail name alt whole wholeAlt>caption</Detail>` | One piece of a screen at about its natural size. "See the whole screen" opens the picture named in `whole` |
| `<Screens shots={[...]}>` | Whole screens in one row, near the end, under "All screens" |
| `<Still name alt whole>` (`components/instruments/Stills.tsx`) | A dark picture from edge to edge of a black window |
| `Screen` | One screenshot inside an instrument, such as Ritase's day |

They all open the same viewer, a `<dialog>` with arrow keys and the source under the
picture. Without scripts they are links to the file.

How to cut a detail is in [windows.md](./windows.md#the-parts-between-the-text).

## When there is no picture

Say so by leaving it out. A figure in `components/figures/` may take its place when the
numbers come from the work, and its caption then says what was drawn and from which
source. An instrument says in one line what is simplified.

A portrait, photos of the ring robot or a recording of MindVerse can be added as any
other picture. The pages are complete without them.
