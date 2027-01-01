"use client";

import { useState } from "react";

import { NoMatch } from "@/components/composed/screen/NoMatch";
import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { useNarrow } from "@/hooks/useNarrow";
import { usePagination } from "@/hooks/usePagination";
import { useFounderHistory } from "@/lib/data/founder-reports";
import {
  FILTERS,
  findEvents,
  groupByDay,
  historyCsv,
  historyNumbers,
  type HistoryFilter,
} from "@/lib/founder/history";
import type { HistoryEvent } from "@/lib/founder/reports-api";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { GoalGate, LoadingRows } from "../live/GoalGate";
import { EventDetails } from "./EventDetails";
import { HistoryRows } from "./HistoryRows";

const PAGE = {
  title: "History",
  icon: "history",
  info: "What you and IntroLee did in this pipeline.",
};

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

function Timeline({ events }: { events: HistoryEvent[] }) {
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const narrow = useNarrow();
  const shown = findEvents(events, filter, query);
  const pages = usePagination(shown, ROWS_PAGE, `${filter} ${query}`);
  const chosen =
    pages.pageItems.find((event) => event.id === picked) ??
    (narrow ? undefined : pages.pageItems[0]);
  const clear = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <RecordPage
      {...PAGE}
      actions={
        <Button size="sm" variant="quiet" onClick={() => download(events)}>
          Download history
        </Button>
      }
      headline={`${events.length} ${events.length === 1 ? "thing" : "things"} happened in this pipeline`}
      numbers={historyNumbers(events, now)}
      aside={
        chosen && !narrow ? (
          <Card aria-live="polite">
            <h2 className="font-sans-semibold text-ink">{chosen.title}</h2>
            <EventDetails event={chosen} />
          </Card>
        ) : null
      }
    >
      {needsTools(events.length) ? (
        <ListTools
          find={{ label: "Search history", value: query, onChange: setQuery }}
          filters={[
            {
              id: "who",
              label: "Who did it",
              value: filter,
              options: FILTERS,
              onChange: (id) => setFilter(id as HistoryFilter),
            },
          ]}
          panel={{ result: `Show ${shown.length}` }}
          onClear={query || filter !== "all" ? clear : undefined}
        />
      ) : null}
      {shown.length ? (
        groupByDay(pages.pageItems, now).map((group) => (
          <HistoryRows
            key={group.title}
            group={group}
            chosen={chosen?.id ?? null}
            inline={narrow}
            onPick={(id) => setPicked((open) => (narrow && open === id ? null : id))}
          />
        ))
      ) : (
        <NoMatch total={events.length} many="events" onClear={clear} />
      )}
      <Pagination {...pages} onChange={pages.setPage} />
    </RecordPage>
  );
}

function HistoryBody({ goalId }: { goalId: string }) {
  const history = useFounderHistory(goalId);
  if (history.status === "loading") return <LoadingRows label="Loading your history" />;
  if (history.status === "ready" && history.data.length) return <Timeline events={history.data} />;
  return (
    <RecordPage {...PAGE}>
      {history.status === "error" ? (
        <ErrorBlock what="your history" message={history.message} onRetry={history.reload} />
      ) : (
        <EmptyBlock
          title="Nothing has happened yet"
          action={
            <Button href="/overview" size="sm" variant="quiet">
              Go to Home
            </Button>
          }
        >
          Searches, emails, answers and calls show up here.
        </EmptyBlock>
      )}
    </RecordPage>
  );
}

export function FounderHistoryPage() {
  return <GoalGate title="History">{(goalId) => <HistoryBody goalId={goalId} />}</GoalGate>;
}
