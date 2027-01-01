"use client";

import { useMemo, useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { usePagination } from "@/hooks/usePagination";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { filterPeople, NO_PEOPLE_FILTERS, personRows, placesOf } from "@/lib/founder/people";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { PeopleTools } from "../people/PeopleTools";
import { SearchNotes } from "../shared/SearchNotes";
import { BuyersTable } from "./BuyersTable";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;

function People({ run, target, product, searchPicker, listRunId }: FinishedSearch) {
  const contacts = useFounderContacts(target.goalId);
  const [filters, setFilters] = useState(NO_PEOPLE_FILTERS);
  const written = contacts.status === "ready" ? contacts.data : null;
  const rows = useMemo(
    () => personRows(run.customers ?? [], written ?? [], target.productId),
    [run.customers, written, target.productId],
  );
  const shown = filterPeople(rows, filters);
  const companies = new Set(rows.map((row) => row.lead.customer.rank)).size;
  const reachable = rows.filter((row) => row.email).length;
  const pages = usePagination(shown, ROWS_PAGE, JSON.stringify(filters));
  return (
    <ListPage
      title="People"
      icon="users"
      info={`The people to talk to about ${run.product.name}.`}
      above={<SearchNotes run={run} />}
      summary={
        rows.length
          ? `${count(rows.length, "person", "people")} at ${count(companies, "company", "companies")}`
          : undefined
      }
      detail={reachable ? `${reachable} with an email` : undefined}
      tools={
        needsTools(rows.length) ? (
          <PeopleTools
            filters={filters}
            onFilters={setFilters}
            shown={shown.length}
            campaigns={product.customer_types}
            places={placesOf(rows)}
          >
            {searchPicker}
          </PeopleTools>
        ) : (
          searchPicker
        )
      }
      pages={pages}
    >
      {rows.length === 0 ? (
        <EmptyBlock
          title="Nobody named yet"
          action={
            <Button href="/companies" size="sm" variant="quiet">
              See the companies
            </Button>
          }
        >
          The websites we read name nobody. Each company page has another way in.
        </EmptyBlock>
      ) : shown.length ? (
        <BuyersTable
          target={target}
          runId={run.run_id}
          listRunId={listRunId}
          rows={pages.pageItems}
          all={rows}
        />
      ) : (
        <NoMatch total={rows.length} many="people" onClear={() => setFilters(NO_PEOPLE_FILTERS)} />
      )}
    </ListPage>
  );
}

export function LivePeoplePage() {
  return (
    <SearchGate title="People" bySearch whileRunning>
      {(search) => <People key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
