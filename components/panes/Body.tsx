"use client";

import dynamic from "next/dynamic";
import { type ComponentType, memo, type ReactNode } from "react";
import { AUTHOR_NAME, EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site-config";
import { works } from "@/lib/works.generated";
import { getPlace } from "@/lib/workspace/places";
import { ARTICLES, FETCH } from "./bodies.generated";

const PAGES: Record<string, ComponentType> = {
  projects: dynamic(() => import("./AllWork").then((m) => m.AllWork)),
  about: dynamic(() => import("./About").then((m) => m.About)),
  resume: dynamic(() => import("./Resume").then((m) => m.Resume)),
  contact: dynamic(() => import("./Contact").then((m) => m.Contact)),
};
const FETCH_PAGE: Record<string, () => Promise<unknown>> = {
  projects: () => import("./AllWork"),
  about: () => import("./About"),
  resume: () => import("./Resume"),
  contact: () => import("./Contact"),
};
/** What a page says under its name. */
const INTROS: Record<string, ReactNode> = {
  about: (
    <p className="pane-lead">
      My full name is Muhamad Farhan Syakir, but Farhan is fine. I’m Asweh online, and some friends
      know me as Aan. I’m a software engineer based in Bandung, Indonesia.
    </p>
  ),
  contact: (
    <p className="pane-lead">
      I’m open to freelance work, research collaborations and new roles. I’m in Bandung, Indonesia
      (UTC+7). You can write to me in English or Indonesian.
    </p>
  ),
  resume: (
    <>
      <p className="pane-lead">
        {AUTHOR_NAME}
        <br />
        Software engineer in Bandung, Indonesia
      </p>
      <ul className="pane-links">
        <li>
          <a href="/resume.pdf" download="Farhan-Syakir-resume.pdf">
            Download the PDF
          </a>
        </li>
        <li>
          <a href={LINKEDIN_URL}>LinkedIn</a>
        </li>
        <li>
          <a href={GITHUB_URL}>GitHub</a>
        </li>
        <li>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </li>
      </ul>
    </>
  ),
};
const asked = new Set<string>();

/** Fetches what a window will show, once. Called when a link is aimed at. */
export function prefetch(id: string) {
  if (asked.has(id)) return;
  asked.add(id);
  void (FETCH[id] ?? FETCH_PAGE[id])?.().catch(() => asked.delete(id));
}

interface HeadProps {
  id: string;
  level: 1 | 2;
  title: string;
  children?: ReactNode;
}

function Head({ id, level, title, children }: HeadProps) {
  const Title = level === 1 ? "h1" : "h2";
  return (
    <header className="pane-head">
      <Title id={`title-${id}`} tabIndex={-1}>
        {title}
      </Title>
      {children}
    </header>
  );
}

/**
 * What stands inside a window: the head in the work's colour, then its article. Moving
 * or filling the window draws the window again, and this has nothing to do with it.
 */
export const Body = memo(function Body({ id, level }: { id: string; level: 1 | 2 }) {
  const work = works.find((w) => w.slug === id);
  if (!work) {
    const Page = PAGES[id];
    return (
      <>
        <Head id={id} level={level} title={getPlace(id)!.name}>
          {INTROS[id]}
        </Head>
        <div className="pane-body">
          <Page />
        </div>
      </>
    );
  }
  const Article = ARTICLES[id as keyof typeof ARTICLES];
  return (
    <>
      <Head id={id} level={level} title={work.name}>
        <p className="pane-what">{work.what}</p>
        <p className="pane-stage" aria-hidden="true">
          {work.stage}
        </p>
      </Head>
      <Article />
    </>
  );
});
