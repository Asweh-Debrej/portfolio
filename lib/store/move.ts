import { START } from "@/lib/instruments/move";
import { remember } from "./instrumentStore";

/** The last move of the robotic arm, and whether it has been carried out. */
export const useMove = remember("move", START);
