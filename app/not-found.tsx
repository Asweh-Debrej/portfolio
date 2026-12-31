import type { Metadata } from "next";
import { Truck } from "@/components/toys/kit";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** The road ends before the edge of the screen, and the truck has stopped. */
export default function NotFound() {
  return (
    <main id="main" className="lost">
      <h1>No page here</h1>
      <p>
        The address may have changed. <a href="/">Head back to the desk</a> or{" "}
        <a href="/projects/">browse all projects</a>.
      </p>
      <svg viewBox="0 0 20 1" aria-hidden="true">
        <path d="M-30 .5H19.5" className="lost-road" />
        <path d="M-30 .5H19.2" className="dashes" />
        <g transform="translate(18.6 .5)">
          <Truck color="var(--red)" />
        </g>
      </svg>
    </main>
  );
}
