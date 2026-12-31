import type { AreaKey } from "@/lib/instruments/staging";
import { remember } from "./instrumentStore";

/**
 * The level of every area, for the coins on the desk and the board in the window.
 * It starts with the made-up agency of the toolkit's own screenshots: level 2,
 * held back by testing.
 */
export const useLevels = remember<Record<AreaKey, number>>("levels", {
  TS: 3,
  RDM: 3,
  VV: 1,
  PI: 2,
  PLAN: 3,
  CM: 3,
  PQA: 1,
  MC: 2,
  CAR: 1,
  MPM: 2,
  PCM: 1,
  GOV: 3,
  II: 2,
});
