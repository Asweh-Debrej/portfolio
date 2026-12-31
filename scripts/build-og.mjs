/**
 * Draws the link previews in `public/og`: one for every work, and the first
 * screen for all other pages. The same pieces go to `public/pieces`, cut out, for the
 * list of all work.
 *
 *   npm run build && npm run gen:og [slug ...]
 *
 * A preview is a first screen for one work: its name, what it is, and a piece of
 * the site standing on the floor. The pieces are taken from the built pages, so
 * nothing here is drawn twice. Run it after changing a name, a colour, a toy or
 * the first screen, and commit the result.
 *
 * It needs Playwright, which is not a dependency of the site: point PLAYWRIGHT at
 * any installed copy, or `npm i --no-save playwright` first. CHROMIUM may name a
 * browser. Node 22.18 or later, for the TypeScript imports.
 */
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import path from "node:path";
import sharp from "sharp";
import { inkOn } from "../lib/work-colors.ts";
import { works } from "../lib/works.generated.ts";

const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright").then(
  (m) => m.default ?? m,
);

const OUT = "public/og";
const CUT = "public/pieces";
const LIST = "lib/pieces.json";
const SITE = "out";
const DARK = "#16130c";
const YELLOW = "#ffd01f";

/**
 * Where each piece comes from. `toy` stands on the desk and is drawn at `t`
 * pixels a stroke; `part` belongs to the window of the work and is photographed
 * there, `wide` pixels wide in the preview and cut to `tall`. `right` and
 * `bottom` place it against the edge and the floor, and `css` is for what only
 * makes sense on this colour. A toy that brings its own bit of road sinks one
 * stroke into the floor, as it does on the desk. There the desk draws the road under
 * the toys, so here they get their ink back. `few` is what stands in the list of all
 * work instead, where the whole part would be too small.
 */
const PIECES = {
  "wira-truckscale": { toy: true, t: 88, right: 62, bottom: 54, css: "--blue: #fff" },
  ritase: {
    toy: true,
    t: 46,
    right: 0,
    bottom: -46,
    css: "--red: #ffd01f; --field: #fff; transform: scaleX(-1)",
  },
  tanoshigo: { toy: true, t: 74, right: 64, bottom: 28, css: "--mint: #ffd01f" },
  "spbe-maturity-toolkit": { toy: true, t: 100, right: 84, css: "--green: #ffd01f" },
  "robotic-arm-control": { toy: true, t: 50, right: 0, css: "--pink: #ffd01f" },
  "fmb-monitoring": { toy: true, t: 38, right: 64, css: "--orange: #ffd01f" },
  "vengeance-strength": { toy: true, t: 42, right: 64, css: "--ink: #fff" },
  "spbe-maturity-thesis": { toy: true, t: 48, right: 40, bottom: -10, css: "--sky: #ffd01f" },
  "juragan-properti-xai": { toy: true, t: 48, right: 64, bottom: 34, css: "--pink: #fff" },
  "asisten-akademik-next-gen": { toy: true, t: 31, right: 64, css: "--mint: #ffd01f" },
  "in-jabar-auditor": { toy: true, t: 42, right: 90, css: "--blue: #ffd01f" },
  "elephant-robot-krai": { toy: true, t: 44, right: 40, css: "--red: #ffd01f" },
  "paragon-planner": {
    toy: true,
    t: 46,
    right: 0,
    bottom: -46,
    css: "--sky: #ffd01f",
    hide: "svg > text:last-of-type",
  },
  ihcd: {
    part: ".training-stage",
    wide: 1200,
    tall: 268,
    right: 0,
    bottom: 14,
    few: ".training-job li:nth-child(-n + 3)",
    // There the line they branch off is missing, so each row is a whole one.
    fewCss: `.training-job svg { display: none }
      .prose .training-job li { padding-left: 1.5rem; background: #16130c; clip-path: inset(12% 0 round 9em) }`,
  },
  "mindverse-xr": { part: ".orbs-stage button", wide: 580, right: 64, bottom: 28 },
  "laksha-horror-game": { part: ".flashlight-stage", wide: 640, tall: 262, right: 64 },
  "ii4031-crypto": { part: ".wheels-row > *", wide: 760, right: 64, bottom: 24 },
  "aan-converter": { part: ".formats-out span", wide: 400, right: 64, bottom: 28 },
  "limitless-poms": {
    part: ".blasts label",
    wide: 1070,
    right: 64,
    bottom: 84,
    few: ".blasts label:nth-child(-n + 6)",
  },
  "pixel-range-measure": { part: ".garden-field", wide: 420, right: 64 },
};

const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(SITE, url.endsWith("/") ? `${url}index.html` : url);
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

/** Runs in the page: keeps one piece of it and builds the preview around that. */
async function compose({ name, what, field, ink, floor, piece, photo, href }) {
  const box = document.createElement("div");
  box.className = "og";
  const thing = photo
    ? Object.assign(new Image(piece.wide), { src: photo })
    : [...document.querySelectorAll(`a.plate[href="${href}"]`)]
        .map((a) => a.closest(".cell"))
        .flatMap((cell) => [...cell.querySelectorAll(".toy")])
        .find((toy) => toy.offsetWidth);
  box.innerHTML = `<h1></h1><p></p><div class="og-piece"></div><footer><b>Farhan Syakir</b><span>asweh.com</span></footer>`;
  box.querySelector("h1").textContent = name;
  box.querySelector("p").textContent = what;
  const spot = box.querySelector(".og-piece");
  spot.style.cssText = `right:${piece.right}px;bottom:${78 + (piece.bottom ?? 0)}px;--t:${piece.t ?? 40}px;${piece.css ?? ""}`;
  spot.append(thing);
  // A line that the floor would cut through.
  if (piece.hide) spot.querySelector(piece.hide).remove();

  const style = document.createElement("style");
  style.textContent = `
    :root { --field: ${field} !important; --on: #ffd01f !important; --ink: #16130c !important }
    body { width: 1200px; height: 630px; overflow: hidden; background: ${field} !important; color: ${ink} }
    .og { position: absolute; inset: 0; overflow: hidden; letter-spacing: -.028em }
    .og h1 { position: absolute; left: 60px; top: 46px; font-size: 150px; line-height: .9; font-weight: 800; white-space: nowrap }
    .og > p { position: absolute; left: 66px; top: 196px; max-width: 1068px; font-size: 46px; line-height: 1.15; font-weight: 640; text-wrap: balance; letter-spacing: -.01em }
    .og-piece { position: absolute; letter-spacing: 0 }
    .og-piece .toy { position: static !important }
    .og-piece .ratings-scale { background: var(--ink) }
    .og-piece .road { stroke: var(--ink) }
    .og-piece img { display: block; max-width: none; height: ${piece.tall ? `${piece.tall}px` : "auto"}; object-fit: cover; object-position: top }
    .og footer { position: absolute; inset: auto 0 0; display: flex; justify-content: space-between; align-items: center; height: 78px; padding: 0 66px; background: ${floor.back}; color: ${floor.text}; font-size: 32px; letter-spacing: -.01em }
    .og footer b { font-weight: 800 }
    .og footer span { font-weight: 640 }
  `;
  document.documentElement.dataset.paint = "yellow";
  document.head.append(style);
  document.body.replaceChildren(box);
  // A photograph has no height before it is read.
  if (photo) await thing.decode();
  // The name takes the width it can get.
  const title = box.querySelector("h1");
  const fit = Math.min(1, 1080 / title.offsetWidth);
  title.style.fontSize = `${150 * fit}px`;
  title.style.top = `${46 + 20 * (1 - fit)}px`;
  const line = box.querySelector("p");
  line.style.top = `${title.offsetTop + title.offsetHeight + 24}px`;
  // A line that would run into the piece stays beside it, on two lines. The box of a toy
  // can be much wider than what it draws, and then there is no room to speak of.
  const [words, shape] = [line, spot].map((part) => part.getBoundingClientRect());
  const room = shape.left - words.left - 30;
  if (room > 450 && words.width > room && words.bottom > shape.top - 24)
    line.style.maxWidth = `${room}px`;
}

const only = process.argv.slice(2);
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const open = async (url, options = {}) => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
    ...options,
  });
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
/** One picture around everything the selector finds in the first instrument. */
async function photograph(page, selector) {
  const found = page.locator(`.pane .instrument ${selector}, .pane ${selector}`);
  await found.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const all = selector.endsWith("img") ? [found.first()] : await found.all();
  const boxes = (await Promise.all(all.map((l) => l.boundingBox()))).filter(Boolean);
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const width = Math.max(...boxes.map((b) => b.x + b.width)) - x;
  const height = Math.max(...boxes.map((b) => b.y + b.height)) - y;
  // Only the piece itself, so that it can stand on any field of its colour.
  await page.addStyleTag({
    content: `.board, .floor, .strip, .pane-head { visibility: hidden }
      html, body, .desk, .pane, .pane-scroll, .pane-body, .pane .instrument { background: transparent !important; box-shadow: none !important }`,
  });
  const shot = await page.screenshot({ clip: { x, y, width, height }, omitBackground: true });
  return `data:image/png;base64,${shot.toString("base64")}`;
}
const save = async (page, name) =>
  sharp(await page.screenshot())
    .resize(1200)
    .png({ palette: true, quality: 92, effort: 10 })
    .toFile(`${OUT}/${name}.png`);

/**
 * Keeps the piece of a preview without anything around it. Whether it ran off the right
 * side or stood on the floor there, it has to do in the list as well. Pictures are cached
 * for a year, so a changed one gets another name.
 */
async function cut(page, slug) {
  await page.addStyleTag({
    content: `html, body { background: transparent !important }
      .og :is(h1, p, footer) { visibility: hidden }`,
  });
  const [w, h] = [2 * 1200, 2 * (630 - 78)];
  const seen = await sharp(await page.screenshot({ omitBackground: true }))
    .extract({ left: 0, top: 0, width: w, height: h })
    .png()
    .toBuffer();
  const { data, info } = await sharp(seen)
    .trim({ background: "#00000000", threshold: 1 })
    .png()
    .toBuffer({ resolveWithObject: true });
  const file = await sharp(data)
    .resize({ width: 680, height: 420, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  const name = `${slug}-${createHash("sha256").update(file.data).digest("hex").slice(0, 8)}.webp`;
  for (const old of readdirSync(CUT))
    if (old.replace(/-[0-9a-f]{8}\.webp$/, "") === slug) rmSync(`${CUT}/${old}`);
  writeFileSync(`${CUT}/${name}`, file.data);
  return {
    file: name,
    w: file.info.width,
    h: file.info.height,
    ...(info.width - info.trimOffsetLeft >= w - 2 && { edge: true }),
    ...(info.height - info.trimOffsetTop >= h - 2 && { floor: true }),
  };
}

for (const dir of [OUT, CUT]) mkdirSync(dir, { recursive: true });
const pieces = {};
for (const work of works.filter((w) => !only.length || only.includes(w.slug))) {
  const piece = PIECES[work.slug];
  if (!piece) throw new Error(`${work.slug} has no piece in scripts/build-og.mjs`);
  const href = `/projects/${work.slug}/`;
  let photo, few;
  if (piece.part) {
    const page = await open(href, {
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 2,
    });
    photo = await photograph(page, piece.part);
    if (piece.few) {
      if (piece.fewCss) await page.addStyleTag({ content: piece.fewCss });
      few = await photograph(page, piece.few);
    }
    await page.close();
  }
  const page = await open("/", { deviceScaleFactor: 2 });
  const black = work.accent === DARK;
  await page.evaluate(compose, {
    name: work.name,
    what: work.what,
    field: work.accent,
    ink: inkOn(work.accent),
    floor: black ? { back: YELLOW, text: DARK } : { back: DARK, text: YELLOW },
    piece,
    photo,
    href,
  });
  await page.waitForTimeout(300);
  await save(page, work.slug);
  if (few) {
    await page.locator(".og-piece img").evaluate((img, src) => {
      img.src = src;
      img.style.height = "auto";
      // Clear of both edges, because these are whole.
      img.style.width = "1040px";
      img.parentElement.style.right = "64px";
    }, few);
    await page.waitForTimeout(200);
  }
  pieces[work.slug] = await cut(page, work.slug);
  await page.close();
}
if (!only.length || only.includes("default")) {
  const page = await open("/");
  await save(page, "default");
}
await browser.close();
server.close();
// Read at the end, because several of these may run side by side.
const list = { ...(existsSync(LIST) && JSON.parse(readFileSync(LIST, "utf8"))), ...pieces };
const sorted = Object.fromEntries(Object.entries(list).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(LIST, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`[og] wrote the previews to ${OUT}`);
