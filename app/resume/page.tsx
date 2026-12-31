import type { Metadata } from "next";
import { Desk } from "@/components/desk/Desk";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Resume",
  description:
    "Resume of Muhamad Farhan Syakir, S.T., M.T.: software engineer at Wira Utama and founder of TanoshiGo. Experience, education, publication and a PDF.",
  path: "/resume/",
});

export default function ResumePage() {
  return <Desk open="resume" />;
}
