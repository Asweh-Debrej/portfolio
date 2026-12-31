"use client";

import dynamic from "next/dynamic";
import { type CSSProperties, useEffect, useState } from "react";
import { getPlace } from "@/lib/workspace/places";
import { SITE_HOST } from "@/lib/site-config";
import { inkOn, truckColor } from "@/lib/work-colors";
import { Logo } from "@/components/Logo";
import { PaintPots } from "./Paint";
import type { Desk } from "./useDesk";

const Find = dynamic(() => import("@/components/panes/Find").then((m) => m.Find), { ssr: false });

/** On a phone there is only room for the first half of the address. */
const [NICK, REST] = SITE_HOST.split(/(?=\.)/);
const PAGES = ["projects", "about", "resume", "contact"].map((id) => getPlace(id)!);

/**
 * The bar the first screen stands on. The road runs into it, and every open work
 * is a truck parked there: in its own colour when it is in front, dark with a
 * coloured cab when it is not.
 */
export function Floor({ desk }: { desk: Desk }) {
  const [finding, setFinding] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { panes, front } = desk;
  const shown = panes.filter((p) => !p.folded).length;

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey)
        return;
      e.preventDefault();
      setFinding(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** The first screen stands on the floor. What comes after it passes behind, and needs an edge. */
  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 2);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  return (
    <nav className="floor" aria-label="Site" data-scrolled={scrolled || undefined}>
      <a href="/" id="home" className="floor-home">
        <Logo />
        <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow">
          <path d="M16 10H4.5M9.5 4.5L4 10l5.5 5.5" />
        </svg>
        <span>
          {NICK}
          <span>{REST}</span>
        </span>
        <span>Home</span>
      </a>
      <div className="floor-pages">
        {PAGES.map((p) => (
          <a key={p.id} href={p.path} aria-current={front === p.id ? "page" : undefined}>
            {p.name}
          </a>
        ))}
        <button
          type="button"
          className="floor-find"
          onClick={() => setFinding(true)}
          title="Ctrl K"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M8.5 2.5a6 6 0 1 0 0 12a6 6 0 1 0 0 -12ZM13 13l4.5 4.5" />
          </svg>
          Find
        </button>
      </div>
      <ul className="trucks" aria-label="Open windows">
        {panes.map(({ id, folded }) => {
          const place = getPlace(id)!;
          const color = place.color && truckColor(place.color);
          return (
            <li key={id}>
              <button
                type="button"
                className="truck"
                data-front={front === id || undefined}
                data-folded={folded || undefined}
                aria-expanded={!folded}
                style={
                  color ? ({ "--c": color, "--ci": inkOn(color) } as CSSProperties) : undefined
                }
                onClick={() => (front === id ? desk.fold(id) : desk.open(id))}
                onAuxClick={(e) => e.button === 1 && desk.close(id)}
              >
                <span>{place.name}</span>
                <i />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="floor-tools">
        {shown > 1 && (
          <button
            type="button"
            onClick={desk.tile}
            aria-pressed={panes.some((p) => p.mode === "tile" && !p.folded)}
          >
            Side by side
          </button>
        )}
        <PaintPots place="floor" />
      </div>
      {finding && <Find onClose={() => setFinding(false)} />}
    </nav>
  );
}
