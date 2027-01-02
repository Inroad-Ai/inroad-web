import { Ic } from "@/components/ui/kit";

/** -1 moves a pipeline one place up the list, 1 one place down. */
export type MoveBy = -1 | 1;

/** The name of a move button, which shows only an arrow. */
export const moveLabel = (text: string, by: MoveBy) =>
  `Move \u201c${text}\u201d ${by < 0 ? "up" : "down"}`;

/** A plain arrow: the kit's own `up` and `down` have a bar and read as upload and download. */
export function MoveArrow({ by }: { by: MoveBy }) {
  return (
    <span aria-hidden className={`grid place-items-center ${by < 0 ? "-rotate-90" : "rotate-90"}`}>
      <Ic n="arrow" size="s" />
    </span>
  );
}
