import type { MetadataRoute } from "next";
import { listProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site-config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    "/about/",
    "/resume/",
    "/contact/",
    ...listProjects().map((p) => `/projects/${p.slug}/`),
  ];
  return paths.map((path) => ({ url: SITE_URL + path }));
}
