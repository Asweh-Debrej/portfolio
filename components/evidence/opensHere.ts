import type { MouseEvent } from "react";

/** A plain click on a picture opens it here. With a key or another button the browser does. */
export function opensHere(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  e.preventDefault();
  return true;
}
