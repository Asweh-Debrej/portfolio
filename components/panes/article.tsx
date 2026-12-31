import type { ComponentType } from "react";
import type { ProjectMeta } from "@/lib/projects-types";
import { Intro } from "./Intro";
import { Rig, WriteToMe } from "./Rig";

interface ArticleFile {
  default: ComponentType<Record<string, unknown>>;
}
/** What an MDX file of a project exports: its text, and its frontmatter as it stands there. */
type ProjectFile = ArticleFile & {
  meta: Omit<ProjectMeta, "stack" | "links"> & Partial<Pick<ProjectMeta, "stack" | "links">>;
};

/**
 * The text of a work, and the tools it was made with. The file itself says with `<Intro />`
 * where the sentence about the work, its status and my role stand. Underneath, in the colour of the
 * work again, where to go on from here: to related works, or to me.
 */
export function article(file: ArticleFile) {
  const { default: Text, meta } = file as ProjectFile;
  // Made once per work: a new component on every render would mount it again.
  const components = { Intro: () => <Intro {...meta} /> };
  return function Article() {
    return (
      <>
        <article className="pane-body prose" data-work={meta.slug}>
          <Text components={components} />
          {meta.stack && (
            <p className="built">
              <b>Built with</b> {meta.stack.join(", ")}
            </p>
          )}
        </article>
        <footer className="pane-foot">
          <div>
            <b>{meta.relation}</b>
            <ul>
              {meta.related.map((slug) => (
                <li key={slug}>
                  <Rig slug={slug} field={meta.accent} />
                </li>
              ))}
            </ul>
          </div>
          <WriteToMe field={meta.accent}>Have a question or a project?</WriteToMe>
        </footer>
      </>
    );
  };
}
