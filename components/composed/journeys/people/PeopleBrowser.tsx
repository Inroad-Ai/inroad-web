"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { Notice } from "@/components/ui/Notice";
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
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { MeetBulkBar } from "./MeetBulkBar";
import { NoMatch } from "./MeetListStates";
import { MeetPeopleTable } from "./MeetPeopleTable";
import { MeetToolbar } from "./MeetToolbar";
import { useMeetSelection } from "./useMeetSelection";

/** What the page around the list has, whether or not anybody is on it yet. */
export interface PeoplePageParts {
  title: string;
  icon: string;
  info: string;
  actions?: ReactNode;
  above?: ReactNode;
  below?: ReactNode;
}

/** Everyone the goal's searches found, as one list. The tab, place, industry, reason and
 * order are kept in the address. */
export function PeopleBrowser({
  everyone,
  goalId,
  run,
  page,
}: {
  everyone: MeetPerson[];
  goalId: string;
  run: MeetPeopleRun | null;
  page: PeoplePageParts;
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
  const pages = usePagination(shown, ROWS_PAGE, JSON.stringify(filters));
  const summary = listSummary(shown);
  const searched = agoText(run?.finished_at);
  const shownIds = useMemo(() => shown.map((person) => person.id), [shown]);
  const pageIds = useMemo(() => pages.pageItems.map((person) => person.id), [pages.pageItems]);
  const selection = useMeetSelection(shownIds);
  const [bulkError, setBulkError] = useState<string | null>(null);

  const detail = [
    `${summary.open} say they are open to talk`,
    `${summary.canHelp} you can help`,
    ...(searched ? [`last search ${searched}`] : []),
  ].join(", ");

  return (
    <ListPage
      {...page}
      summary={`${summary.total} ${summary.total === 1 ? "person" : "people"}`}
      detail={summary.total ? detail : undefined}
      tools={
        <>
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
              found={shown.length}
              long={needsTools(everyone.length)}
            />
          </div>
          {bulkError ? <Notice boxed>{bulkError}</Notice> : null}
        </>
      }
      pages={pages}
      below={
        <>
          {page.below}
          {/* Room for the bar at the bottom of a phone. */}
          {selection.count > 0 ? <div aria-hidden className="h-40 md:hidden" /> : null}
        </>
      }
    >
      {shown.length ? (
        <MeetPeopleTable
          people={pages.pageItems.map((person) => withReasonFirst(person, filters.reason))}
          goalId={goalId}
          selection={selection}
          pageIds={pageIds}
        />
      ) : (
        <NoMatch
          blocking={blockingFilters(everyone, filters)}
          onRemove={(key) => change({ ...filters, [key]: "" })}
          onClear={() => change({ ...NO_FILTERS, sort: filters.sort })}
        />
      )}
    </ListPage>
  );
}
