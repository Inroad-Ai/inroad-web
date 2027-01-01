"use client";

import { useState } from "react";

import { ErrorBlock, EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { useNarrow } from "@/hooks/useNarrow";
import { useFounderHistory } from "@/lib/data/founder-reports";
import {
  dateOf,
  FILTERS,
  groupByDay,
  historyCsv,
  timeOf,
  type HistoryFilter,
  type HistoryGroup,
} from "@/lib/founder/history";
import type { HistoryEvent } from "@/lib/founder/reports-api";

import { GoalGate, LoadingRows } from "../live/GoalGate";

function Filter({
  value,
  onChange,
}: {
  value: HistoryFilter;
  onChange: (next: HistoryFilter) => void;
}) {
  return (
    <div role="group" aria-label="Show" className="flex gap-0.5 rounded-md bg-surface-raised p-1">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          aria-pressed={value === filter.id}
          onClick={() => onChange(filter.id)}
          className={`h-8 rounded-sm px-3 text-sm max-sm:h-11 ${
            value === filter.id
              ? "bg-paper font-sans-semibold text-ink shadow-sm"
              : "text-ink-muted"
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

/** On a phone the details open under the row, where the tap was. Beside the list elsewhere. */
function Rows({
  group,
  chosen,
  inline,
  onPick,
}: {
  group: HistoryGroup;
  chosen: string | null;
  inline: boolean;
  onPick: (id: string) => void;
}) {
  return (
    <section aria-label={group.title}>
      <h2 className="mb-2 text-sm font-sans-semibold text-ink">{group.title}</h2>
      <Card padding="sm">
        <ul>
          {group.events.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                aria-pressed={chosen === event.id}
                onClick={() => onPick(event.id)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm ${
                  chosen === event.id ? "bg-accent-subtle" : "hover:bg-surface-raised"
                }`}
              >
                <span className="w-12 shrink-0 text-ink-muted">
                  {group.title === "Before" ? dateOf(event.at) : timeOf(event.at)}
                </span>
                <span className="shrink-0 text-accent">
                  <Ic n={event.actor === "you" ? "user" : "zap"} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans-semibold text-ink">{event.title}</span>
                  {event.detail ? (
                    <span className="block text-ink-muted">{event.detail}</span>
                  ) : null}
                </span>
                <span className="shrink-0 text-ink-muted max-sm:sr-only">{event.by}</span>
              </button>
              {inline && chosen === event.id ? (
                <div role="status" className="px-2 pb-3 pt-2">
                  <Details event={event} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}

function Details({ event }: { event: HistoryEvent }) {
  return (
    <>
      <p className="text-sm text-ink-muted">
        {event.by}, {dateOf(event.at)} {timeOf(event.at)}
      </p>
      {event.steps?.length ? (
        <ol className="mt-3 grid gap-3 border-l-2 border-accent-line pl-4 text-sm">
          {event.steps.map((step) => (
            <li key={step.label}>
              <p className="font-sans-semibold text-ink">{step.label}</p>
              <p className="text-ink-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      ) : event.detail ? (
        <p className="mt-3 text-sm text-ink">{event.detail}</p>
      ) : null}
    </>
  );
}

function About({ event }: { event: HistoryEvent }) {
  return (
    <Card aria-live="polite">
      <h2 className="font-sans-semibold text-ink">{event.title}</h2>
      <Details event={event} />
    </Card>
  );
}

function download(events: HistoryEvent[]) {
  // The mark tells a spreadsheet the file is UTF-8.
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${historyCsv(events)}`], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "inroad-history.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function Timeline({ events, filter }: { events: HistoryEvent[]; filter: HistoryFilter }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const narrow = useNarrow();
  const groups = groupByDay(events, filter, now);
  const shown = groups.flatMap((group) => group.events);
  const chosen = shown.find((event) => event.id === picked) ?? (narrow ? undefined : shown[0]);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
      <div className="grid grid-cols-1 gap-5">
        {groups.length ? (
          groups.map((group) => (
            <Rows
              key={group.title}
              group={group}
              chosen={chosen?.id ?? null}
              inline={narrow}
              onPick={(id) => setPicked((open) => (narrow && open === id ? null : id))}
            />
          ))
        ) : (
          <EmptyBlock title="Nothing here yet">Choose All to see everything.</EmptyBlock>
        )}
      </div>
      <div className="grid gap-4 lg:sticky lg:top-4">
        {chosen && !narrow ? <About event={chosen} /> : null}
        <Card>
          <h2 className="font-sans-semibold text-ink">Keep a copy</h2>
          <p className="mb-3 text-sm text-ink-muted">Your history as a spreadsheet file.</p>
          <Button
            size="sm"
            variant="quiet"
            className="max-sm:h-11"
            onClick={() => download(events)}
          >
            Download history
          </Button>
        </Card>
      </div>
    </div>
  );
}

function HistoryBody({ goalId }: { goalId: string }) {
  const history = useFounderHistory(goalId);
  const [filter, setFilter] = useState<HistoryFilter>("all");

  const body = () => {
    if (history.status === "loading") return <LoadingRows label="Loading your history" />;
    if (history.status === "error") {
      return <ErrorBlock what="your history" message={history.message} onRetry={history.reload} />;
    }
    if (!history.data.length) {
      return (
        <EmptyBlock title="Nothing has happened yet">
          Searches, emails, answers and calls show up here.
        </EmptyBlock>
      );
    }
    return <Timeline events={history.data} filter={filter} />;
  };

  return (
    <div className="max-w-5xl">
      <PageHeader
        title="History"
        icon="history"
        info="What you and IntroLee did in this pipeline."
        actions={<Filter value={filter} onChange={setFilter} />}
      />
      {body()}
    </div>
  );
}

export function FounderHistoryPage() {
  return <GoalGate title="History">{(goalId) => <HistoryBody goalId={goalId} />}</GoalGate>;
}
