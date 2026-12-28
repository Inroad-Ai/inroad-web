import { DataTable } from "@/components/ui/DataTable";
import { formatFigure, type AskTable as Table } from "@/lib/ask/visuals";

import { AskFigure } from "./AskFigure";

export function AskTable({ table }: { table: Table }) {
  // Figures line up on the right; a year in a number column keeps its own look.
  const numeric = table.columns.map((_, c) =>
    table.rows.every((row) => typeof row[c] !== "string"),
  );
  return (
    <AskFigure {...table}>
      <DataTable
        columns={table.columns.map((label, c) => ({
          key: `c${c}`,
          label,
          className: numeric[c] ? "sm:text-right tabular-nums" : undefined,
        }))}
        rows={table.rows.map((row, r) => ({
          id: `r${r}`,
          cells: Object.fromEntries(
            row.map((cell, c) => [
              `c${c}`,
              typeof cell === "number" ? formatFigure(cell, "") : (cell ?? "Not known"),
            ]),
          ),
        }))}
      />
    </AskFigure>
  );
}
