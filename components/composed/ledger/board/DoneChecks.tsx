"use client";

import type { CheckRow } from "@/lib/ledger/work-done";
import { letterSent } from "@/lib/ledger/work-board";

import { useWork } from "../shell/use-work";
import { Chip } from "../ui/Chip";

/** What was asked, what is true, and how well they match. */
export function DoneChecks({ rows, label }: { rows: CheckRow[]; label: string }) {
  const work = useWork();
  return (
    <table className="t2 cmp" aria-label={label}>
      <tbody>
        {rows.map((row) => {
          const sent = row.letter ? letterSent(work, row.letter) : false;
          return (
            <tr key={row.name}>
              <td>
                <b>{row.name}</b>
              </td>
              <td>{row.found}</td>
              <td>
                <Chip tone={sent ? "bl" : row.tone}>{(sent && row.sent) || row.word}</Chip>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
