import type { Metadata } from "next";
import { Desk } from "@/components/desk/Desk";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "All work",
  description:
    "Twenty projects by Farhan Syakir: operations software, research, a language platform, robots, games and small tools.",
  path: "/projects/",
});

export default function WorkPage() {
  return <Desk open="projects" />;
}
