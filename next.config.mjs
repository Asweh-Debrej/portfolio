import createMDX from "@next/mdx";
import remarkGfm from "remark-gfm";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import remarkKeepTogether from "./scripts/keep-together.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  reactStrictMode: true,
  // `npm run lint` covers this. Doing it again here only slows the build.
  eslint: { ignoreDuringBuilds: true },
  // We intentionally avoid server-only features (route handlers, ISR, middleware)
  // so the build is fully portable as a static artifact (`out/`).
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      remarkGfm,
      remarkFrontmatter,
      [remarkMdxFrontmatter, { name: "meta" }],
      remarkKeepTogether,
    ],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
