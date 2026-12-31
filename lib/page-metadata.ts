import type { Metadata } from "next";
import { SITE_NAME } from "./site-config";

interface Page {
  title: string;
  description: string;
  /** With both slashes, the way the static host serves it. */
  path: string;
  /** File in `public/og`, without the extension. */
  image?: string;
}

/** Title, canonical URL and link preview of one page. */
export function pageMetadata({ title, description, path, image = "default" }: Page): Metadata {
  const images = [
    { url: `/og/${image}.png`, width: 1200, height: 630, alt: `${title}, ${SITE_NAME}` },
  ];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
