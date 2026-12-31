"use client";

import { DataTable } from "@/components/ui/DataTable";
import { TextLink } from "@/components/ui/TextLink";
import type { WorkHistoryItem } from "@/lib/api-client/client";
import { agoText } from "@/lib/data/meet-people-view";
import { itemTook, openWork } from "@/lib/work/history";
import { workResult, workTitle } from "@/lib/work/work";

import { FoundNames, ResultBadge } from "./WorkRow";

const COLUMNS = [
  { key: "what", label: "What ran" },
  { key: "result", label: "Result" },
  { key: "found", label: "Who or what it found" },
  { key: "took", label: "Took", className: "whitespace-nowrap" },
  { key: "when", label: "Ended", className: "whitespace-nowrap" },
];

/** The same runs as the list, one line each, for comparing them. */
export function WorkTable({ items }: { items: WorkHistoryItem[] }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={items.map((item) => {
        const open = openWork(item);
        return {
          id: item.id,
          cells: {
            what: (
              <>
                <span className="font-sans-semibold text-ink">
                  {open ? <TextLink href={open.href}>{workTitle(item)}</TextLink> : workTitle(item)}
                </span>
                {item.looked_for ? (
                  <span className="block text-ink-muted">{item.looked_for}</span>
                ) : null}
              </>
            ),
            result: <ResultBadge item={item} />,
            found:
              item.status === "failed" ? (
                <span className="text-ink-muted">{workResult(item)}</span>
              ) : (
                <FoundNames item={item} />
              ),
            took: itemTook(item) ?? "Not kept",
            when: agoText(item.finished_at ?? item.started_at),
          },
        };
      })}
    />
  );
}
