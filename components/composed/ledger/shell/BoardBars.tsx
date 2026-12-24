import type { BoardColumn } from "@/lib/ledger/types";

/** Five tiny bars, one for each board column, beside the board's name in the menu. */
export function BoardBars({ board }: { board: BoardColumn[] }) {
  const sizes = board.map((column) => column.cards.length + column.more);
  const top = Math.max(1, ...sizes);
  return (
    <span className="b5" aria-hidden="true">
      {sizes.map((size, index) => (
        <i key={index} style={{ height: 4 + (10 * size) / top }} />
      ))}
    </span>
  );
}
