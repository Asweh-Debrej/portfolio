#!/usr/bin/env node
/**
 * Turns captured screens into the pictures the site serves.
 *
 *   node scripts/add-shots.mjs list.json
 *
 * `list.json` lives with the captures, outside the repository:
 *
 *   { "from": "ritase/layar/01-peta.png", "name": "ritase-map-0557",
 *     "app": "Ritase, 18 Dec 2026", "taken": "2026-12-30", "data": "simulated",
 *     "width": 1600, "crop": [left, top, width, height],
 *     "phone": [left, top, width, height] }
 *
 * `from` is relative to the list. Every picture becomes a WebP in `public/work`,
 * all but the smallest also at half size. A detail that would be too small to read
 * on a phone brings a second, narrower cut under `phone`, out of the same capture or
 * out of the one named in `phoneFrom`. Sizes go to
 * `lib/shots.json`, and where the picture came from to `content/shots.json`, which
 * the viewer reads. A name is an address that browsers keep for a year: a changed
 * picture needs a new one.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "work");
const SIZES = join(ROOT, "lib", "shots.json");
const LOG = join(ROOT, "content", "shots.json");
const DATA = ["simulated", "sample", "test", "real"];

const listFile = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(listFile)) {
  console.error("usage: node scripts/add-shots.mjs <list.json>");
  process.exit(1);
}
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

const sizes = read(SIZES);
const log = read(LOG);
mkdirSync(OUT, { recursive: true });

const work = JSON.parse(readFileSync(listFile, "utf8")).map(async (shot) => {
  const { from, name, app, taken, data, width = 1600, crop, phone, quality = 82 } = shot;
  const { phoneFrom = from } = shot;
  if (!/^[a-z0-9-]+$/.test(name))
    throw new Error(`${name}: use lowercase letters, digits and dashes`);
  if (!app || !/^\d{4}-\d\d-\d\d$/.test(taken) || !DATA.includes(data)) {
    throw new Error(`${name}: needs app, taken (YYYY-MM-DD) and data (${DATA.join(", ")})`);
  }
  const cut = (box, file = from) => {
    const image = sharp(resolve(dirname(listFile), file));
    if (!box) return image;
    const [left, top, w, h] = box;
    return image.extract({ left, top, width: w, height: h });
  };
  const save = (w, suffix = "", box = crop, file = from) =>
    cut(box, file)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(join(OUT, `${name}${suffix}.webp`));

  const full = await save(width);
  const entry = { w: full.width, h: full.height };
  if (full.width > 700) entry.half = (await save(Math.round(full.width / 2), "-half")).width;
  if (phone) {
    const { width: w, height: h } = await save(phone[2], "-phone", phone, phoneFrom);
    entry.phone = { w, h };
  }
  sizes[name] = entry;
  log[name] = { app, taken, data };
  return `${name} ${full.width}x${full.height} ${Math.round(full.size / 1024)} kB`;
});

console.log((await Promise.all(work)).join("\n"));
writeFileSync(SIZES, `${JSON.stringify(sorted(sizes), null, 2)}\n`);
writeFileSync(LOG, `${JSON.stringify(sorted(log), null, 2)}\n`);
