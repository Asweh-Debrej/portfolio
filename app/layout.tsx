import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { StoreBoot } from "@/components/site/StoreBoot";
import { BOOT_SCRIPT } from "@/lib/boot";
import { FIELD } from "@/lib/store/settingsStore";
import {
  AUTHOR_ALIASES,
  AUTHOR_NAME,
  DEFAULT_KEYWORDS,
  EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site-config";

const park = localFont({
  src: "./fonts/national-park.woff2",
  weight: "400 800",
  variable: "--font-park",
  fallback: ["Trebuchet MS", "sans-serif"],
});

/** Holds only the characters this site writes in Japanese. */
const klee = localFont({
  src: "./fonts/klee-one.woff2",
  weight: "600",
  variable: "--font-klee",
  adjustFontFallback: false,
});

const ogImage = {
  url: "/og/default.png",
  width: 1200,
  height: 630,
  alt: "Farhan Syakir, software engineer in Bandung, Indonesia",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s - ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  creator: AUTHOR_NAME,
  applicationName: "asweh.com",
  category: "portfolio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: FIELD.yellow },
    { media: "(prefers-color-scheme: dark)", color: FIELD.night },
  ],
  width: "device-width",
  initialScale: 1,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: AUTHOR_NAME,
  alternateName: AUTHOR_ALIASES,
  url: SITE_URL,
  email: EMAIL,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Wira Utama" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Institut Teknologi Bandung" },
  address: { "@type": "PostalAddress", addressLocality: "Bandung", addressCountry: "ID" },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${park.variable} ${klee.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <StoreBoot />
        {children}
      </body>
    </html>
  );
}
