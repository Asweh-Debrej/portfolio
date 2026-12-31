import type { MDXComponents } from "mdx/types";
import { Detail } from "@/components/evidence/Detail";
import { Band, Beside } from "@/components/evidence/Layout";
import { Screens } from "@/components/evidence/Screens";

/** Components every MDX file can use without importing them. */
const components: MDXComponents = { Band, Beside, Detail, Screens };

export function useMDXComponents(own: MDXComponents = {}): MDXComponents {
  return { ...components, ...own };
}
