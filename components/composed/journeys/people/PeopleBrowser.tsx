"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";
import { useDescribed } from "@/lib/data/meet-people";
import {
  blockingFilters,
  filtersFromQuery,
  industriesIn,
  listSummary,
  queryWithFilters,
  reasonsIn,
  withReasonFirst,
} from "@/lib/data/meet-list";
import {
  NO_FILTERS,
  agoText,
  facetsOf,
  filterPeople,
  sortPeople,
  statusCounts,
  type MeetFilters,
} from "@/lib/data/meet-people-view";

import { MeetBulkBar } from "./MeetBulkBar";
import { NoMatch } from "./MeetListStates";
import { MeetPeopleTable } from "./MeetPeopleTable";
import { MeetToolbar } from "./MeetToolbar";
import { useMeetSelection } from "./useMeetSelection";

const PAGE_SIZE = 20;

/** Everyone the goal's searches found, as one list. The tab, place, industry, reason and
 * order are kept in the address. */
export function PeopleBrowser({
  everyone,
  goalId,
  run,
}: {
  everyone: MeetPerson[];
  goalId: string;
  run: MeetPeopleRun | null;
}) {
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams();
  const [query, setQuery] = useState("");
  const filters = { ...filtersFromQuery(search), query };
  const change = (next: MeetFilters) => {
    setQuery(next.query);
    const to = queryWithFilters(search.toString(), next);
    if (to !== search.toString()) {
      router.replace(to ? `${path}?${to}` : path, { scroll: false });
    }
  };

  useDescribed(goalId, everyone);
  const counts = useMemo(() => statusCounts(everyone), [everyone]);
  const places = useMemo(() => facetsOf(everyone).places.map((place) => place.name), [everyone]);
  const industries = useMemo(() => industriesIn(everyone), [everyone]);
  const reasons = useMemo(() => reasonsIn(everyone), [everyone]);
  const shown = sortPeople(filterPeople(everyone, filters), filters.sort);
  const pages = usePagination(shown, PAGE_SIZE);
  const summary = listSummary(shown);
  const searched = agoText(run?.finished_at);
  const shownIds = useMemo(() => shown.map((person) => person.id), [shown]);
  const pageIds = useMemo(() => pages.pageItems.map((person) => person.id), [pages.pageItems]);
  const selection = useMeetSelection(shownIds);
  const [bulkError, setBulkError] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 min-w-0 gap-4">
      {selection.count > 0 ? (
        <MeetBulkBar
          count={selection.count}
          goalId={goalId}
          pickedIds={selection.ids}
          onClear={selection.clear}
          onError={setBulkError}
        />
      ) : null}
      {/* On a phone the bar for the people picked is at the bottom, so the list stays still. */}
      <div className={selection.count > 0 ? "md:hidden" : ""}>
        <MeetToolbar
          filters={filters}
          onChange={change}
          counts={counts}
          places={places}
          industries={industries}
          reasons={reasons}
          total={counts[filters.status]}
          found={shown.length}
        />
      </div>
      {bulkError ? <Notice boxed>{bulkError}</Notice> : null}
      {shown.length ? (
        <>
          <MeetPeopleTable
            people={pages.pageItems.map((person) => withReasonFirst(person, filters.reason))}
            goalId={goalId}
            selection={selection}
            pageIds={pageIds}
          />
          {pages.pageCount > 1 ? (
            <Pagination
              page={pages.page}
              pageCount={pages.pageCount}
              total={pages.total}
              pageSize={pages.pageSize}
              onChange={pages.setPage}
            />
          ) : null}
          <p
            className={`flex flex-wrap gap-x-5 gap-y-1 px-1 text-sm text-ink-muted ${selection.count > 0 ? "max-md:pb-40" : ""}`}
          >
            <span>
              <b className="text-ink">{summary.total}</b>{" "}
              {summary.total === 1 ? "person" : "people"}
            </span>
            <span>
              <b className="text-ink">{summary.open}</b> say they are open to talk
            </span>
            <span>
              <b className="text-ink">{summary.canHelp}</b> you can help
            </span>
            {searched ? <span className="sm:ml-auto">Last search {searched}</span> : null}
          </p>
        </>
      ) : (
        <NoMatch
          blocking={blockingFilters(everyone, filters)}
          onRemove={(key) => change({ ...filters, [key]: "" })}
          onClear={() => change({ ...NO_FILTERS, sort: filters.sort })}
        />
      )}
    </div>
  );
}
