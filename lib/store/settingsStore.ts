/**
 * The colour the desk is painted, persisted under `aan:settings`.
 *
 * `null` means the visitor has not chosen: yellow by day, night when the system
 * asks for dark. The script in `lib/boot.ts` reads the same key before the first
 * paint, so a change here has to be made there too.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const PAINTS = ["yellow", "pink", "sky", "mint", "night"] as const;
export type Paint = (typeof PAINTS)[number];

/** Field colours, for the browser's own bars. The style sheet has the same values. */
export const FIELD: Record<Paint, string> = {
  yellow: "#ffd01f",
  pink: "#ffb0d0",
  sky: "#a5d8ff",
  mint: "#9ff0cf",
  night: "#17140d",
};

interface SettingsStore {
  paint: Paint | null;
  setPaint: (paint: Paint) => void;
}

export const systemPaint = (): Paint =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "yellow";

export function applyPaint(choice: Paint | null) {
  if (typeof document === "undefined") return;
  const paint = choice ?? systemPaint();
  document.documentElement.dataset.paint = paint;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", FIELD[paint]);
  }
  document
    .querySelector('link[rel="icon"][type="image/svg+xml"]')
    ?.setAttribute("href", `/icon-${paint}.svg`);
}

const isPaint = (v: unknown): v is Paint => PAINTS.includes(v as Paint);

/**
 * Versions 1 and 2 stored a light or dark theme. Version 1 wrote "light" for
 * everyone, so only its "dark" says what a visitor wanted.
 */
export function migrateSettings(persisted: unknown, version: number): { paint: Paint | null } {
  const old = persisted as { theme?: unknown; paint?: unknown } | null;
  if (version >= 3) return { paint: isPaint(old?.paint) ? old.paint : null };
  if (old?.theme === "dark") return { paint: "night" };
  return { paint: old?.theme === "light" && version === 2 ? "yellow" : null };
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      paint: null,
      setPaint: (paint) => {
        set({ paint });
        applyPaint(paint);
      },
    }),
    {
      name: "aan:settings",
      version: 3,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ paint }) => ({ paint }),
      migrate: migrateSettings,
      onRehydrateStorage: () => (state) => applyPaint(state?.paint ?? null),
    },
  ),
);
