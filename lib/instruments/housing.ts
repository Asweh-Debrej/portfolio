/**
 * Results of the housing paper for its two upper price classes, copied from the
 * tables of doi.org/10.1108/IJHMA-01-2026-0006.
 *
 * `error` is the mean absolute percentage error against the asking price, on the
 * fifth of the listings that was kept out of training. The paper has a third
 * class for very low prices, which this site leaves out.
 */

export type Segment = "medium" | "high";

/** Lowest and highest asking price in each class, in rupiah. */
export const BOUNDS: Record<Segment, [number, number]> = {
  medium: [37_000_000, 1_612_000_000],
  high: [1_612_505_000, 10_000_000_000],
};

export interface Model {
  name: string;
  error: Record<Segment, number>;
}

export const MODELS: Model[] = [
  { name: "XGBoost, tuned", error: { medium: 26.53, high: 14.6 } },
  { name: "Random forest", error: { medium: 27.84, high: 15.7 } },
  { name: "Random forest, tuned", error: { medium: 28.91, high: 16.57 } },
  { name: "XGBoost", error: { medium: 28.53, high: 17.13 } },
  { name: "Neural network", error: { medium: 31.68, high: 20.81 } },
  { name: "Linear regression", error: { medium: 49.71, high: 35.97 } },
  { name: "Support vectors", error: { medium: 55.91, high: 36.22 } },
];

export const BEST = MODELS[0];

export const segmentOf = (price: number): Segment => (price < BOUNDS.high[0] ? "medium" : "high");

/** How far the best model was off on average for homes in this class, in rupiah. */
export const typicalMiss = (price: number) => (price * BEST.error[segmentOf(price)]) / 100;

export interface Driver {
  name: string;
  weight: number;
  kind: "place" | "house";
}

/** What tuned XGBoost used most, as the paper reports it. One scale for both classes. */
export const DRIVERS: Record<Segment, Driver[]> = {
  medium: [
    { name: "Garage", weight: 0.1158, kind: "house" },
    { name: "Bathrooms", weight: 0.0928, kind: "house" },
    { name: "Neighbourhood", weight: 0.0724, kind: "place" },
    { name: "Floors", weight: 0.0466, kind: "house" },
    { name: "District", weight: 0.0432, kind: "place" },
  ],
  high: [
    { name: "Neighbourhood", weight: 0.2028, kind: "place" },
    { name: "City", weight: 0.1367, kind: "place" },
    { name: "Land size", weight: 0.0561, kind: "house" },
    { name: "Main road", weight: 0.053, kind: "place" },
    { name: "District", weight: 0.0522, kind: "place" },
  ],
};

/** "Rp 212 million", "Rp 4.2 billion" */
export function rupiah(value: number) {
  const billion = value >= 1e9;
  const n = value / (billion ? 1e9 : 1e6);
  const shown = billion ? (Math.round(n * 10) / 10).toString() : Math.round(n).toString();
  return `Rp ${shown} ${billion ? "billion" : "million"}`;
}
