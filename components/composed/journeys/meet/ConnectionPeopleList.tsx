"use client";

import { useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { PickList } from "@/components/ui/PickList";
import { usePagination } from "@/hooks/usePagination";
import { filterConnections, NOTHING_SHARED, type ConnectionRow } from "@/lib/data/connections-view";

const PAGE_SIZE = 12;

/** Everyone, drawn or not, to find by name or by what is shared. Pressing one shows them in
 * the drawing. */
export function ConnectionPeopleList({
  rows,
  groups,
  chosen,
  onChoose,
}: {
  rows: ConnectionRow[];
  groups: { id: string; label: string }[];
  chosen: string | null;
  onChoose: (personId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const shown = filterConnections(rows, { query, group });
  const pages = usePagination(shown, PAGE_SIZE);
  const clear = () => {
    setQuery("");
    setGroup("");
  };
  const narrowed = Boolean(query || group);
  return (
    <section aria-label="Everyone" className="grid grid-cols-1 min-w-0 gap-3">
      <h2 className="flex items-baseline justify-between gap-3 font-sans-semibold text-ink">
        Everyone
        <span role="status" className="text-sm font-sans text-ink-muted">
          {shown.length === rows.length ? rows.length : `${shown.length} of ${rows.length}`}
        </span>
      </h2>
      <ListTools
        find={{ label: "Search names or companies", value: query, onChange: setQuery }}
        filters={[
          {
            id: "shared",
            label: "What you share",
            value: group,
            options: [
              { id: "", label: "Anything shared or not" },
              ...groups,
              { id: NOTHING_SHARED, label: "Nothing found yet" },
            ],
            onChange: setGroup,
          },
        ]}
        onClear={narrowed ? clear : undefined}
      />
      {shown.length ? (
        <PickList
          label="People"
          items={pages.pageItems}
          picked={chosen ? [chosen] : []}
          onPick={onChoose}
        />
      ) : (
        <EmptyBlock
          title="Nobody matches"
          action={
            <Button size="sm" variant="quiet" onClick={clear}>
              Clear filters
            </Button>
          }
        >
          Try another name, or show everyone.
        </EmptyBlock>
      )}
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </section>
  );
}
