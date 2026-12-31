import { Board } from "./Board";
import { DeskFrame } from "./DeskFrame";

/** One page of the site: the desk, with the window this address stands for already open. */
export function Desk({ open }: { open?: string }) {
  return (
    <DeskFrame open={open}>
      <Board behind={Boolean(open)} />
    </DeskFrame>
  );
}
