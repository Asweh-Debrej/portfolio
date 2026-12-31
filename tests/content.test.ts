// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import log from "@/content/shots.json";
import pieces from "@/lib/pieces.json";
import { CAREER, endOf, period } from "@/lib/career";
import { AUDIENCES, PARTS, type ProjectMeta } from "@/lib/projects-types";
import shots from "@/lib/shots.json";
import { SITE_DESCRIPTION } from "@/lib/site-config";
import { contrast, inkOn } from "@/lib/work-colors";
import { works } from "@/lib/works.generated";
import { getPlace } from "@/lib/workspace/places";

const DIR = "content/projects";
const files = readdirSync(DIR).filter((f) => f.endsWith(".mdx") && !f.startsWith("_"));
const projects = files.map((file) => {
  const { data, content } = matter(readFileSync(`${DIR}/${file}`, "utf8"));
  return { file, meta: data as ProjectMeta, content };
});

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? walk(`${dir}/${e.name}`)
      : /\.(tsx?|mdx?|css|mjs)$/.test(e.name)
        ? [`${dir}/${e.name}`]
        : [],
  );

describe("project content", () => {
  it.each(projects)("$file is complete", ({ file, meta, content }) => {
    expect(`${meta.slug}.mdx`).toBe(file);
    for (const field of [
      "title",
      "name",
      "what",
      "lead",
      "status",
      "role",
      "summary",
      "relation",
    ] as const)
      expect(meta[field], field).toBeTruthy();
    expect(meta.related.length).toBeGreaterThan(0);
    for (const slug of meta.related)
      expect(works.some((w) => w.slug === slug && slug !== meta.slug)).toBe(true);
    expect(PARTS).toContain(meta.part);
    expect(AUDIENCES).toContain(meta.audience);
    // Longer than this is cut in search results.
    expect(meta.summary.length).toBeLessThanOrEqual(165);
    expect(content.trim().length).toBeGreaterThan(300);
    for (const { href } of meta.links ?? []) expect(href).toMatch(/^https:\/\//);
  });

  it.each(projects)("$file shows the work before it explains it", ({ content }) => {
    const text = content.replace(/^import .*$/gm, "").trim();
    expect(text.split("<Intro />").length).toBe(2);
    // One component, the thing to try or to look at, with a caption at most.
    expect(text.split("<Intro />")[0].trim()).toMatch(/^<([A-Z]\w+)\b[^>]*(\/>|>[^<]*<\/\1>)$/s);
  });

  it.each(projects)("$file says what I did", ({ content }) => {
    expect(content).toMatch(/^## My part$|<Card title="My part">/m);
  });

  it.each(projects)("$file has a readable colour and a preview image", ({ meta }) => {
    expect(contrast(inkOn(meta.accent), meta.accent)).toBeGreaterThanOrEqual(4.5);
    expect(existsSync(`public/og/${meta.slug}.png`)).toBe(true);
    const { file } = pieces[meta.slug as keyof typeof pieces];
    expect(existsSync(`public/pieces/${file}`)).toBe(true);
  });

  it("orders every project once, and the generated list agrees", () => {
    const inOrder = projects.map((p) => p.meta).sort((a, b) => a.rank - b.rank);
    expect(new Set(inOrder.map((m) => m.rank)).size).toBe(projects.length);
    expect(works.map((w) => w.slug)).toEqual(inOrder.map((m) => m.slug));
    // Run `npm run gen:projects` when this fails.
    for (const w of works) expect(w.status).toBe(inOrder.find((m) => m.slug === w.slug)!.status);
  });

  it("only links to places that exist", () => {
    const pages = ["content/about.mdx", "content/resume.mdx"].map((f) => readFileSync(f, "utf8"));
    const all = [...projects.map((p) => p.content), ...pages].join("\n");
    for (const [, slug] of all.matchAll(/\]\(\/projects\/([^/)]+)\/\)/g))
      expect(getPlace(slug), slug).toBeDefined();
    for (const [, slug] of all.matchAll(/ work="([^"]+)"/g))
      expect(getPlace(slug), slug).toBeDefined();
    for (const slug of CAREER.flatMap((c) => c.works)) expect(getPlace(slug), slug).toBeDefined();
  });
});

describe("pictures", () => {
  const sizes = shots as Record<string, { w: number; h: number; half?: number; phone?: object }>;
  const origins = log as Record<string, { app: string; taken: string; data: string }>;
  const files = readdirSync("public/work");
  const source = ["content", "components"]
    .flatMap(walk)
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");

  it("are all there, and nothing is there without being listed", () => {
    const listed = Object.entries(sizes).flatMap(([name, { half, phone }]) => [
      `${name}.webp`,
      ...(half ? [`${name}-half.webp`] : []),
      ...(phone ? [`${name}-phone.webp`] : []),
    ]);
    expect(files.sort()).toEqual(listed.sort());
  });

  it("say which version they show, when it was taken and what kind of data is on it", () => {
    expect(Object.keys(origins)).toEqual(Object.keys(sizes));
    for (const [name, { app, taken, data }] of Object.entries(origins)) {
      expect(app, name).toMatch(/\d/);
      expect(taken, name).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(["simulated", "sample", "test", "real"], name).toContain(data);
    }
  });

  it("are all used, and only pictures that exist are asked for", () => {
    const asked = projects.flatMap((p) =>
      [...p.content.matchAll(/(?:name[=:]|whole=)\s*"([\w-]+)"/g)].map((m) => m[1]),
    );
    expect(asked.length).toBeGreaterThan(50);
    for (const name of asked) expect(sizes, name).toHaveProperty(name);
    // Ritase's day makes these names out of the hour.
    const unused = Object.keys(sizes).filter(
      (name) => !source.includes(name) && !/^ritase-(map|driver)-\d{4}$/.test(name),
    );
    expect(unused).toEqual([]);
  });
});

/** Only the words of a source, without capitals and accents, so that two can be compared. */
const words = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
const TOOLS = /<Tools>([^<]+)<\/Tools>/g;
const fromMdx = (s: string) =>
  words(
    s
      .replace(TOOLS, "")
      .replaceAll("**", "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
  );
const fromTex = (s: string) =>
  words(
    s
      .replace(/^\s*%.*$/gm, "")
      // LaTeX sets a straight apostrophe as a curly one.
      .replaceAll("'", "’")
      .replace(/\\textbf\{--\}|\\textendash\{\}/g, "–")
      .replace(/ \\tools\{[^}]*\}/g, "")
      .replace(/\\href\{[^}]*\}/g, "")
      .replace(/\\(?:textbf|emph|color)\b/g, "")
      .replace(/\\([#&%])/g, "$1")
      .replace(/[{}]/g, ""),
  );

describe("the resume, on the web and as a PDF", () => {
  const web = readFileSync("content/resume.mdx", "utf8");
  const source = readFileSync("resume/resume.tex", "utf8");
  const tex = fromTex(source);
  const dates = (s: string) =>
    [
      ...new Set(
        s.match(
          /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec) 20\d\d – (?:present|\w{3} 20\d\d)/g,
        ),
      ),
    ].sort();

  it("gives the same dates in both", () => {
    expect(dates(words(web))).toEqual(dates(tex));
    expect(dates(tex).length).toBeGreaterThan(5);
  });

  it("says the same about every job, study and project", () => {
    const lines = web
      .split("\n")
      .filter((l) => /^(- )?[A-Z[]/.test(l))
      .map((l) => fromMdx(l.replace(/^- /, "")));
    const heads = [...web.matchAll(/ (?:title|at|when|where)="([^"]+)"/g)]
      .map((m) => words(m[1]))
      // The PDF gives no year for some of the projects.
      .filter((s) => !/^20\d\d$/.test(s));
    expect(lines.length).toBeGreaterThan(20);
    for (const text of [...lines, ...heads]) expect(tex).toContain(text);
  });

  it("lists the same skills, languages and tools", () => {
    const rows = [...web.matchAll(/^\s+\[\s*"[^"]+",\s*"([^"]+)",?\s*\],$/gm)];
    expect(rows).toHaveLength(9);
    for (const [, row] of rows) expect(tex).toContain(words(row));
    const tools = [...web.matchAll(TOOLS)];
    expect(tools.length).toBeGreaterThan(10);
    for (const [, list] of tools) expect(source).toContain(list);
  });

  it("has the same sections in the same order", () => {
    const names = (s: string, heading: RegExp) => [...s.matchAll(heading)].map((m) => m[1]);
    expect(names(web, /^## (.+)$/gm)).toEqual(
      names(source, /^\\section\{(.+)\}$/gm).map((s) => s.replace("\\&", "&")),
    );
  });

  it("agrees with the roads on the profile", () => {
    // Two jobs at the inspectorate share one road, and side projects have none in the resume.
    for (const c of CAREER.filter((c) => c.id !== "side")) expect(web, c.id).toContain(period(c));
    for (const c of CAREER) expect(endOf(c)).toBeLessThanOrEqual(1);
  });

  it("never puts the phone number on the web", () => {
    const all = ["app", "components", "content", "lib"]
      .flatMap(walk)
      .map((f) => readFileSync(f, "utf8"));
    for (const text of all) expect(text).not.toMatch(/\+62[\s\d()-]{8,}|tel:/);
  });
});

describe("house rules", () => {
  it("sets apostrophes and quotation marks the way print does", () => {
    const copy = walk("content").filter((f) => f.endsWith(".mdx"));
    const bad = copy.flatMap((f) => {
      const source = readFileSync(f, "utf8").replace(/\r/g, "");
      const prose = source
        .replace(/^---\n[^]*?\n---\n/, "")
        .replace(/^import .*$/gm, "")
        .replace(/<[A-Z][^]*?\/>/g, "");
      const quoted = prose.replace(/<[^>]*>/g, "").match(/"[^"\n]*"/g) ?? [];
      return [...(source.match(/\w'\w+/g) ?? []), ...quoted];
    });
    expect(bad).toEqual([]);
  });

  it("uses no em dashes or emoji", () => {
    const dirs = ["app", "components", "content", "docs", "lib", "scripts", "tests"];
    const bad = [...dirs.flatMap(walk), "CLAUDE.md", "README.md"].filter((f) =>
      /[\u2014\p{Extended_Pictographic}]/u.test(readFileSync(f, "utf8").replace(/[©®™↔]/g, "")),
    );
    expect(bad).toEqual([]);
  });

  it("keeps the site description within a search result", () => {
    expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });
});
