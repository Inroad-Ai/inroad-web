"use client";

import type { ReactNode } from "react";

import { EmptyState } from "./EmptyState";

export interface DataColumn {
  key: string;
  label: string;
  className?: string;
}

export interface DataRow {
  id: string;
  cells: Record<string, ReactNode>;
  onOpen?: () => void;
}

// Clicks on these act on their own and must not also open the row.
const INTERACTIVE = "a,button,input,select,textarea,label,[role=menu]";

export function DataTable({
  columns,
  rows,
  empty,
}: {
  columns: DataColumn[];
  rows: DataRow[];
  empty?: ReactNode;
}) {
  if (rows.length === 0) {
    return empty ?? <EmptyState className="py-10 text-center">Nothing here yet.</EmptyState>;
  }

  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full text-sm">
        <thead className="bg-side">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`h-11 whitespace-nowrap px-3 text-left font-sans-medium text-ink-muted ${column.className ?? ""}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={`h-14 border-t border-line ${row.onOpen ? "cursor-pointer hover:bg-surface-raised" : ""}`}
              tabIndex={row.onOpen ? 0 : undefined}
              onClick={(event) => {
                if (!(event.target as Element).closest(INTERACTIVE)) row.onOpen?.();
              }}
              onKeyDown={(event) => {
                if (event.target === event.currentTarget && event.key === "Enter") row.onOpen?.();
              }}
            >
              {columns.map((column) => (
                <td key={column.key} className={`px-3 py-2 ${column.className ?? ""}`}>
                  {row.cells[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
