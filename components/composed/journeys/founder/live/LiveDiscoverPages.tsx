"use client";

import { useMemo, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { filterPeople, NO_PEOPLE_FILTERS, personRows, placesOf } from "@/lib/founder/people";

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
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader
        title="People"
        icon="users"
        info={`The people to talk to about ${run.product.name}.`}
      />
      <SearchNotes runId={run.run_id} notes={run.notes} />
      {rows.length === 0 ? (
        <EmptyBlock title="Nobody named yet">
          The pages we read did not name anyone.{" "}
          <TextLink href="/companies">See the companies</TextLink>
        </EmptyBlock>
      ) : (
        <>
          <p className="text-lg font-sans-semibold text-ink">
            {`${count(rows.length, "person", "people")} at ${count(companies, "company", "companies")}`}
            {reachable ? (
              <span className="font-sans text-base text-ink-muted">
                {`, ${reachable} with an email`}
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PeopleTools
              filters={filters}
              onFilters={setFilters}
              campaigns={product.customer_types}
              places={placesOf(rows)}
            />
            {searchPicker}
          </div>
          {shown.length ? (
            <BuyersTable target={target} runId={run.run_id} listRunId={listRunId} rows={shown} />
          ) : (
            <EmptyBlock
              title="Nobody matches these filters"
              action={
                <Button size="sm" variant="quiet" onClick={() => setFilters(NO_PEOPLE_FILTERS)}>
                  Show everyone
                </Button>
              }
            >
              {`All ${rows.length} people are still here.`}
            </EmptyBlock>
          )}
        </>
      )}
    </div>
  );
}

export function LivePeoplePage() {
  return (
    <SearchGate title="People" bySearch whileRunning>
      {(search) => <People key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
