import type { ComponentType } from "react";
import { Arm } from "./Arm";
import { Barbell } from "./Barbell";
import { Cards } from "./Cards";
import { Coins } from "./Coins";
import { Degrees } from "./Degrees";
import { Drivers } from "./Drivers";
import type { ToyProps } from "./kit";
import { Report } from "./Report";
import { Rings } from "./Rings";
import { Road } from "./Road";
import { Scale } from "./Scale";
import { Shift } from "./Shift";
import { Thesis } from "./Thesis";
import { Week } from "./Week";

/** Every toy on the desk. `docs/toys.md` says what each one shows and where its numbers come from. */
export const TOYS: Record<string, ComponentType<ToyProps>> = {
  arm: Arm,
  barbell: Barbell,
  cards: Cards,
  coins: Coins,
  degrees: Degrees,
  drivers: Drivers,
  report: Report,
  rings: Rings,
  road: Road,
  scale: Scale,
  shift: Shift,
  thesis: Thesis,
  week: Week,
};
