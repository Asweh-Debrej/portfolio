/**
 * Where the visitor left every mechanism, persisted under `aan:instruments`.
 *
 * Each mechanism has a place of its own and brings its own beginning, so this
 * file knows none of them, and none is loaded before it is shown. A place whose
 * shape changes gets a new name: what was saved under the old one is not found.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Kept = Record<string, unknown>;

export const useInstrumentStore = create<Kept>()(
  persist((): Kept => ({}), {
    name: "aan:instruments",
    version: 6,
    skipHydration: true,
    storage: createJSONStorage(() => localStorage),
    // Earlier versions kept other things under the same names.
    migrate: () => ({}),
  }),
);

export interface Remembered<T> {
  /** The hook: what is there now. */
  (): T;
  first: T;
  get: () => T;
  /** Takes the new state, or only what changes in it. */
  set: (next: T extends readonly unknown[] ? T : T extends object ? Partial<T> : T) => void;
  reset: () => void;
}

/**
 * A place in the store for one mechanism.
 *
 *   const useGarden = remember("garden", { pieces: [] });
 *
 * Two mechanisms that share a place work on the same thing: the coins on the
 * desk are the board in the window.
 */
export function remember<T>(name: string, first: T): Remembered<T> {
  const read = (s: Kept) => (name in s ? (s[name] as T) : first);
  const get = () => read(useInstrumentStore.getState());
  const isParts = (v: unknown): v is object =>
    typeof v === "object" && v !== null && !Array.isArray(v);
  return Object.assign(
    function useRemembered() {
      return useInstrumentStore(read);
    },
    {
      first,
      get,
      set: (next: unknown) =>
        useInstrumentStore.setState({ [name]: isParts(next) ? { ...get(), ...next } : next }),
      reset: () => useInstrumentStore.setState({ [name]: first }),
    },
  );
}
