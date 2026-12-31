"use client";

import { useEffect } from "react";
import { useInstrumentStore } from "@/lib/store/instrumentStore";
import { useSettingsStore } from "@/lib/store/settingsStore";

function readStores() {
  void useSettingsStore.persist.rehydrate();
  void useInstrumentStore.persist.rehydrate();
}

/**
 * Loads persisted state after hydration, so the server HTML always matches.
 *
 * It reads again whenever this document may have gone stale: restored from the
 * back/forward cache, activated after a prerender, or changed in another tab.
 */
export function StoreBoot() {
  useEffect(() => {
    readStores();
    // Left behind by the desktop version of this site.
    localStorage.removeItem("aan:windows");

    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) readStores();
    };
    window.addEventListener("pageshow", onShow);
    window.addEventListener("storage", readStores);
    document.addEventListener("prerenderingchange", readStores);
    return () => {
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("storage", readStores);
      document.removeEventListener("prerenderingchange", readStores);
    };
  }, []);
  return null;
}
