import type { Metadata } from "next";
import { Desk } from "@/components/desk/Desk";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Who Farhan Syakir is: software engineer at Wira Utama, founder of TanoshiGo and ITB graduate, with the years since 2021 and a few moments from the work.",
  path: "/about/",
});

export default function AboutPage() {
  return <Desk open="about" />;
}
