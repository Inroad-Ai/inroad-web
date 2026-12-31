"use client";

import { useEffect } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import type { WorkItem } from "@/lib/api-client/client";
import { useWorkHistory } from "@/lib/data/work";
import { KIND_WORDS, WORK_PAGE, isNarrowed, spanText, type WorkQuery } from "@/lib/work/history";
import type { Goal } from "@/lib/workspace/types";

import { useWorkQuery } from "./useWorkQuery";
import { FinishedList } from "./WorkLists";
import { WorkOverview } from "./WorkOverview";
import { WorkRow } from "./WorkRow";
import { WorkTable } from "./WorkTable";

/** Everything the goal's searches did: the totals, and each run with what it found. */
export function WorkHistory({ goal, latest }: { goal: Goal; latest: WorkItem[] }) {
  const { query, text, setText, set, clear, view, setView } = useWorkQuery();
  const history = useWorkHistory(goal.id, query, latest[0]?.id ?? "");

  // An old link can name a page the list no longer has.
  const lastPage =
    history.status === "ready" ? Math.max(1, Math.ceil(history.data.total / WORK_PAGE)) : null;
  const past = lastPage !== null && query.page > lastPage;
  useEffect(() => {
    if (past) set({ page: lastPage });
  }, [past, lastPage, set]);

  if (history.status === "loading" || past) {
    return (
      <div className="grid gap-4" aria-busy="true" aria-label="Loading your history">
        <Skeleton className="h-80 rounded-card" />
        <Skeleton className="h-48 rounded-card" />
      </div>
    );
  }
  if (history.status === "error") {
    // The last few runs are already here, so a history that fails still leaves something.
    return (
      <>
        <ErrorBlock what="your history" message={history.message} onRetry={history.reload} />
        {latest.length > 0 ? <FinishedList items={latest} /> : null}
      </>
    );
  }

  const { items, total, stats } = history.data;
  const narrowed = isNarrowed(query);
  const nothing = stats.completed + stats.failed === 0;
  return (
    <>
      <WorkOverview stats={stats} journey={goal.journey} query={query} onChange={set} />
      {nothing ? null : (
        <section aria-label="Finished work" className="grid min-w-0 gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-base font-sans-semibold text-ink">Finished</h2>
            <p role="status" className="text-sm text-ink-muted">
              {`${total} ${total === 1 ? "result" : "results"}`}
              {query.from ? `, ${spanText(query.from, query.to)}` : ""}
            </p>
          </div>
          <ListTools
            find={{
              label: "Search names or topics",
              value: text,
              onChange: setText,
            }}
            filters={[
              ...(stats.kinds.length > 1 || query.kind
                ? [
                    {
                      id: "kind",
                      label: "Kind of work",
                      value: query.kind,
                      options: [
                        { id: "", label: "All work" },
                        ...stats.kinds.map(({ kind, runs }) => ({
                          id: kind,
                          label: `${KIND_WORDS[kind]} (${runs})`,
                        })),
                      ],
                      onChange: (kind: string) => set({ kind: kind as WorkQuery["kind"] }),
                    },
                  ]
                : []),
              {
                id: "result",
                label: "How it ended",
                value: query.outcome,
                options: [
                  { id: "", label: "Any result" },
                  { id: "completed", label: "Finished" },
                  { id: "failed", label: "Did not finish" },
                ],
                onChange: (outcome) => set({ outcome: outcome as WorkQuery["outcome"] }),
              },
            ]}
            onClear={narrowed ? clear : undefined}
            view={view}
            onView={setView}
          />
          {items.length === 0 ? (
            <EmptyBlock
              title="Nothing matches"
              action={
                <Button size="sm" variant="quiet" onClick={clear}>
                  Clear filters
                </Button>
              }
            >
              Try another word, or look at a longer time.
            </EmptyBlock>
          ) : view === "table" ? (
            <WorkTable items={items} />
          ) : (
            <ul className="divide-y divide-line rounded-card border border-line bg-surface">
              {items.map((item) => (
                <WorkRow key={item.id} item={item} />
              ))}
            </ul>
          )}
          <Pagination
            page={query.page}
            pageCount={Math.ceil(total / WORK_PAGE)}
            total={total}
            pageSize={WORK_PAGE}
            onChange={(page) => set({ page })}
          />
        </section>
      )}
    </>
  );
}
