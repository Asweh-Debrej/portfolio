import type { Metadata } from "next";
import { Desk } from "@/components/desk/Desk";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "How to reach Farhan Syakir: e-mail, LinkedIn and GitHub. Based in Bandung, Indonesia.",
  path: "/contact/",
});

export default function ContactPage() {
  return <Desk open="contact" />;
}
