import type { Metadata } from "next";
import { Desk } from "@/components/desk/Desk";
import { pageMetadata } from "@/lib/page-metadata";
import { getProject, listProjects } from "@/lib/projects";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/lib/site-config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return listProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, title, summary, tags, stack } = getProject((await params).slug)!;
  return {
    ...pageMetadata({ title, description: summary, path: `/projects/${slug}/`, image: slug }),
    keywords: [...tags, ...stack],
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug, title, summary, tags, year, links } = getProject((await params).slug)!;
  const url = `${SITE_URL}/projects/${slug}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          [SITE_NAME, `${SITE_URL}/`],
          ["All work", `${SITE_URL}/projects/`],
          [title, url],
        ].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
      },
      {
        "@type": "CreativeWork",
        name: title,
        description: summary,
        keywords: tags.join(", "),
        creator: { "@type": "Person", name: AUTHOR_NAME, url: SITE_URL },
        dateCreated: String(year),
        url,
        ...(links.length > 0 && { sameAs: links.map((l) => l.href) }),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Desk open={slug} />
    </>
  );
}
