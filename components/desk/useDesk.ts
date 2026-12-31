"use client";

import {
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import * as P from "@/lib/workspace/panes";
import { getPlace, idOf, isPlace, pathOf } from "@/lib/workspace/places";
import { isWide } from "@/lib/workspace/wide";
import { SITE_NAME, SITE_TITLE } from "@/lib/site-config";

/** Kept in the entry of the browser's history, so reload and Back find it again. */
interface Saved {
  desk?: unknown;
  /** The workspace this entry was opened from. */
  before?: unknown;
}

/** Three columns only when each stays wide enough to read. */
const tilesThatFit = () => (window.innerWidth >= 1360 ? 3 : 2);

const saved = () => (window.history.state ?? {}) as Saved;

/** Takes places and sizes from the screen, and what is open from history. */
const keepPlaces = (next: P.Panes, now: P.Panes): P.Panes =>
  next.map((p) => {
    const here = now.find((q) => q.id === p.id);
    return here && !p.folded && here.mode !== "tile"
      ? { ...p, mode: here.mode, rect: here.rect, back: here.back }
      : p;
  });

export interface Desk {
  panes: P.Panes;
  /** The pane in front, if any is open. */
  front: string | undefined;
  /** The pane this document was loaded for. */
  entry: string | undefined;
  open: (id: string, from?: HTMLElement) => void;
  close: (id: string) => void;
  fold: (id: string) => void;
  focus: (id: string) => void;
  home: () => void;
  place: (id: string, rect: P.Rect) => void;
  fill: (id: string) => void;
  tile: () => void;
  /** Where a pane was opened from, once, for the way it grows. */
  takeOrigin: (id: string) => DOMRect | undefined;
}

/**
 * The workspace: which works are open, kept in step with the address bar.
 *
 * Opening a work adds an entry to the browser's history, so Back closes it.
 * Everything else (moving, folding, bringing to the front) rewrites the entry
 * in place. Nothing is stored anywhere else.
 */
export function useDesk(entry: string | undefined): Desk {
  const [panes, setPanes] = useState<P.Panes>(() => (entry ? P.open([], entry) : []));
  const now = useRef(panes);
  const origins = useRef(new Map<string, DOMRect>());
  const openers = useRef(new Map<string, HTMLElement>());
  const wantsFocus = useRef<string | null>(null);
  const scrolls = useRef(new Map<string, number>());

  const show = useCallback((next: P.Panes) => {
    const from = P.front(now.current)?.id;
    const to = P.front(next)?.id;
    const phone = !isWide();
    // On a phone the page itself scrolls, so every view has its own position.
    if (phone && from !== to) scrolls.current.set(from ?? "", window.scrollY);
    now.current = next;
    flushSync(() => setPanes(next));
    document.title = to ? `${getPlace(to)!.name} - ${SITE_NAME}` : SITE_TITLE;
    if (phone && from !== to) window.scrollTo(0, scrolls.current.get(to ?? "") ?? 0);
  }, []);

  const save = useCallback((next: P.Panes, how: "push" | "replace") => {
    const before = how === "push" ? now.current : saved().before;
    const url = pathOf(P.front(next)?.id);
    window.history[`${how}State`]({ desk: next, before } satisfies Saved, "", url);
  }, []);

  const commit = useCallback(
    (next: P.Panes, how: "push" | "replace" = "replace") => {
      save(next, how);
      show(next);
    },
    [save, show],
  );

  useLayoutEffect(() => {
    const restored = P.restore(saved().desk, isPlace);
    if (restored && (P.front(restored)?.id ?? null) === (idOf(location.pathname) ?? null)) {
      now.current = restored;
      setPanes(restored);
    } else {
      window.history.replaceState({ ...window.history.state, desk: now.current }, "");
    }
    const onPop = () => {
      const id = idOf(location.pathname);
      if (id === undefined) return;
      const next = P.restore(saved().desk, isPlace) ?? (id ? P.open([], id) : []);
      const closed = P.front(now.current)?.id;
      show(keepPlaces(next, now.current));
      if (closed && !next.some((p) => p.id === closed && !p.folded)) returnFocus.current(closed);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [show]);

  /** After a pane goes away: back to what opened it, or to the pane now in front. */
  const returnFocus = useRef((id: string) => {
    const opener = openers.current.get(id);
    const front = P.front(now.current)?.id;
    // The board lies under every window that is left, so its trucks only count without one.
    const isFree = !front || !opener?.closest(".board");
    if (isFree && opener?.isConnected && opener.checkVisibility({ visibilityProperty: true }))
      opener.focus({ preventScroll: true });
    else if (front) document.getElementById(`title-${front}`)?.focus({ preventScroll: true });
    else document.getElementById("home")?.focus({ preventScroll: true });
  });

  useEffect(() => {
    const id = wantsFocus.current;
    if (!id) return;
    wantsFocus.current = null;
    document.getElementById(`title-${id}`)?.focus({ preventScroll: true });
  }, [panes]);

  const actions = useMemo(
    () => ({
      open(id: string, from?: HTMLElement) {
        const current = now.current;
        const known = current.some((p) => p.id === id);
        if (from) {
          openers.current.set(id, from);
          const seen = known && !current.find((p) => p.id === id)!.folded;
          if (!seen) origins.current.set(id, from.getBoundingClientRect());
        }
        wantsFocus.current = id;
        if (P.front(current)?.id === id) {
          document.getElementById(`title-${id}`)?.focus({ preventScroll: true });
          wantsFocus.current = null;
          return;
        }
        commit(P.open(current, id, tilesThatFit()), known ? "replace" : "push");
      },
      close(id: string) {
        const next = P.close(now.current, id);
        const before = P.restore(saved().before, isPlace);
        // Going back leaves no dead entry behind; anything else rewrites this one.
        if (before && P.sameWorks(before, next)) {
          window.history.back();
          return;
        }
        commit(next);
        returnFocus.current(id);
      },
      fold(id: string) {
        commit(P.fold(now.current, id));
      },
      focus(id: string) {
        if (P.front(now.current)?.id !== id) commit(P.open(now.current, id, tilesThatFit()));
      },
      home() {
        if (P.visible(now.current).length) commit(P.foldAll(now.current), "push");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      place(id: string, rect: P.Rect) {
        commit(P.place(now.current, id, rect));
      },
      fill(id: string) {
        commit(P.toggleFill(now.current, id));
      },
      tile() {
        commit(P.toggleTiles(now.current, tilesThatFit()));
      },
      takeOrigin(id: string) {
        const origin = origins.current.get(id);
        origins.current.delete(id);
        return origin;
      },
    }),
    [commit],
  );

  return { panes, front: P.front(panes)?.id, entry, ...actions };
}

/** The work a plain click on a link inside the site should open, if it is one. */
export function linkedPlace(
  e: MouseEvent,
): { id: string | null; link: HTMLAnchorElement } | undefined {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
  if (
    !link ||
    link.target ||
    link.hasAttribute("download") ||
    link.origin !== location.origin ||
    link.hash
  )
    return;
  const id = idOf(link.pathname);
  return id === undefined ? undefined : { id, link };
}
