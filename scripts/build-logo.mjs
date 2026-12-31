/**
 * Makes everything that follows from the drawings of the logo in `brand/`: the three
 * colours of each version, the icons of the site, and the icon of the tab for every paint.
 *
 *   npm run gen:logo
 *
 * The drawings are made in VectorCraft, see `docs/logo.md`. Run it after changing one,
 * and commit the result. The logo beside the name is `components/Logo.tsx`. A test
 * compares it with `brand/mark-small.svg`.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { FIELD } from "../lib/store/settingsStore.ts";

const COLOURS = { ink: "#16130c", white: "#ffffff", yellow: "#ffd01f" };
const VERSIONS = ["mark", "mark-small", "lockup", "lockup-stacked"];
const ICO_SIZES = [16, 32, 48];

const read = (name) => readFileSync(`brand/${name}.svg`, "utf8");

/** A square drawing at `size` pixels. The size goes into the drawing, so nothing is scaled afterwards. */
const png = (name, size) =>
  sharp(Buffer.from(read(name).replace("<svg ", `<svg width="${size}" height="${size}" `)))
    .png({ compressionLevel: 9 })
    .toBuffer();

/** An ICO file is a list of where each picture stands, and then the pictures. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let at = head.length;
  pictures.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(data.length, entry + 8);
    head.writeUInt32LE(at, entry + 12);
    at += data.length;
  });
  return Buffer.concat([head, ...pictures.map((p) => p.data)]);
}

for (const [colour, value] of Object.entries(COLOURS)) {
  mkdirSync(`brand/${colour}`, { recursive: true });
  for (const name of VERSIONS)
    writeFileSync(`brand/${colour}/${name}.svg`, read(name).replaceAll("currentColor", value));
}

for (const [paint, field] of Object.entries(FIELD)) {
  const [ground, trucks] = paint === "night" ? [field, COLOURS.yellow] : [field, COLOURS.ink];
  const icon = read("icon").replace(/#ffd01f|#16130c/g, (c) =>
    c === COLOURS.ink ? trucks : ground,
  );
  writeFileSync(`public/icon-${paint}.svg`, icon);
}
const pictures = await Promise.all(
  ICO_SIZES.map(async (size) => ({ size, data: await png("icon", size) })),
);
writeFileSync("app/favicon.ico", ico(pictures));
writeFileSync("app/apple-icon.png", await png("app-icon", 180));
writeFileSync("brand/app-icon.png", await png("app-icon", 1024));
