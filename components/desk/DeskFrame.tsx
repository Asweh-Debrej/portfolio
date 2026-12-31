"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
  useRef,
} from "react";
import { prefetch } from "@/components/panes/Body";
import { Pane } from "@/components/panes/Pane";
import { visible } from "@/lib/workspace/panes";
import { idOf } from "@/lib/workspace/places";
import { Floor } from "./Floor";
import { linkedPlace, useDesk } from "./useDesk";
import { useRoom } from "./useRoom";

/** Everything that is alive on every page: the open works, the desk behind them and the floor. */
export function DeskFrame({ open, children }: { open?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const desk = useDesk(open);
  useRoom(root, desk.panes);

  const onClick = (e: MouseEvent) => {
    const to = linkedPlace(e);
    if (!to) return;
    e.preventDefault();
    if (to.id) desk.open(to.id, to.link);
    else desk.home();
  };
  /** The article is on its way before the finger is up. */
  const onAim = (e: SyntheticEvent) => {
    const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href^='/']");
    const id = link && idOf(link.pathname);
    if (id) prefetch(id);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const at = e.target as Element;
    // Inside a dialog Escape closes that dialog, and the window under it stays.
    const pane = at.closest("dialog") ? null : at.closest<HTMLElement>(".pane");
    if (pane) desk.close(pane.dataset.id!);
  };

  const shown = visible(desk.panes);
  const tiles = shown.filter((p) => p.mode === "tile");
  const loose = shown.filter((p) => p.mode === "auto");

  return (
    <div
      ref={root}
      className="desk"
      data-open={desk.front}
      onClick={onClick}
      onPointerOver={onAim}
      onFocus={onAim}
      onTouchStart={onAim}
      onKeyDown={onKeyDown}
    >
      <main id="main">
        {desk.panes.map((p) => (
          <Pane
            key={p.id}
            state={p}
            desk={desk}
            slot={p.mode === "tile" ? tiles.indexOf(p) : loose.indexOf(p)}
            of={tiles.length}
          />
        ))}
        {children}
      </main>
      <Floor desk={desk} />
    </div>
  );
}
