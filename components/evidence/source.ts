import SOURCES from "@/content/shots.json";
import type { ShotName } from "./ShotImage";

interface Source {
  app: string;
  taken: string;
  data: "simulated" | "sample" | "test" | "real";
}

/** What a visitor should know about the data on a picture. Nothing to say when it is real. */
export const DATA = {
  simulated: "Simulated data.",
  sample: "Sample data.",
  test: "Test data.",
  real: "",
};

export function sourceOf(name: ShotName): Source | undefined {
  return (SOURCES as Record<string, Source>)[name];
}
