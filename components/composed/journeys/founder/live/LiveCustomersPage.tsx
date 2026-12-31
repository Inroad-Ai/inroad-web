"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { useDealCalls } from "@/lib/data/founder-deals";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import {
  compareHref,
  countFilters,
  emailsHref,
  filterCompanies,
  loosenOptions,
  NO_FILTERS,
  sortCompanies,
  type CompanyLead,
  type CompanySort,
} from "@/lib/founder/companies";
import {
  companyKey,
  customersCsv,
  leftOut,
  listDate,
  segments,
  typeNamer,
} from "@/lib/founder/customers";
import { leadsFrom } from "@/lib/founder/leads";
import {
  checked,
  foundSoFar,
  inOrder,
  isChecking,
  liveCustomerHref,
  sameOrder,
  steadyOrder,
} from "@/lib/founder/live";
import { bestFirst, isPotential } from "@/lib/founder/match";
import { reachedByCompany } from "@/lib/founder/outcomes";
import { isNew } from "@/lib/founder/searches";

import { CompaniesEmpty } from "../companies/CompaniesEmpty";
import { CompaniesTools } from "../companies/CompaniesTools";
import { FilterSelects } from "../companies/FilterSelects";
import { ShowOnly } from "../companies/ShowOnly";
import { NothingPasses } from "../companies/NothingPasses";
import { PickedBar } from "../companies/PickedBar";
import { StartWithThese } from "../companies/StartWithThese";
import { SearchNotes } from "../shared/SearchNotes";
import { CustomersTable } from "./CustomersTable";
import { LeftOutByYou } from "./LeftOutByYou";
import { MarketBrief } from "./MarketBrief";
import { SearchAgain } from "./SearchAgain";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const MOST_LIKELY = 3;

function download(name: string, csv: string) {
  // The mark at the start tells Excel the file is UTF-8, so names keep their accents.
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function Customers({
  target,
  run,
  product,
  searchPicker,
  oneSearch,
  showAll,
  searching,
  moving,
  listRunId,
}: FinishedSearch) {
  const contacts = useFounderContacts(target.goalId);
  const calls = useDealCalls(target.goalId);
  const params = useSearchParams();
  // The Campaigns page opens the companies of one campaign.
  const [filters, setFilters] = useState({
    ...NO_FILTERS,
    type: params.get("campaign") ?? NO_FILTERS.type,
  });
  const [sort, setSort] = useState<CompanySort>("best");
  const [choosing, setChoosing] = useState(false);
  const [onScreen, setOnScreen] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const router = useRouter();
  const view = params.get("tab") === "brief" ? "brief" : "list";

  const customers = useMemo(
    () => [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank),
    [run.customers],
  );
  const steady = searching ? steadyOrder(onScreen, customers) : null;
  // Remembered between polls, so rows already on screen keep their places as new ones arrive.
  if (steady && !sameOrder(steady, onScreen)) setOnScreen(steady);
  const typeName = typeNamer(product.customer_types);
  // Ones still being checked have nothing to count, filter by or export yet.
  const decided = checked(customers);
  const types = segments(
    decided,
    product.customer_types.map((type) => type.id),
  );
  const chosen = product.customer_types.find((type) => type.id === filters.type);
  const chosenChip = types.find((type) => type.id === filters.type);
  const madeOn = listDate(run.finished_at ?? run.created_at);
  const written = contacts.status === "ready" ? contacts.data : [];
  // Without the calls the rows still show the message status, so a failed read is not an error.
  const reached = reachedByCompany(
    written,
    calls.status === "ready" ? calls.data : [],
    target.productId,
  );
  const leads: CompanyLead[] = leadsFrom(customers, written, target.productId).map((lead) => ({
    ...lead,
    reached: lead.contact ? reached.get(lead.contact.customer_key) : null,
  }));
  const read = leads.filter((lead) => !isChecking(lead.customer));
  const passing = filterCompanies(leads, filters);
  const shown = steady
    ? inOrder(passing, steady, (lead) => companyKey(lead.customer))
    : sortCompanies(passing, sort);
  const fresh = new Set(customers.filter((c) => isNew(c, run)).map((c) => c.rank));
  const removed = leftOut(run);
  const ticked = read.filter((lead) => picked.includes(companyKey(lead.customer)));
  const named = decided.filter((c) => c.contact.person).length;
  const unreachable = read.filter((lead) => lead.state === "none").length;
  const csv = (rows: CompanyLead[]) =>
    download(
      `companies-${run.run_id}.csv`,
      customersCsv(
        rows.map((lead) => lead.customer),
        typeName,
      ),
    );
  const selects = {
    filters,
    onFilters: setFilters,
    types,
    typeName,
    sort,
    onSort: setSort,
    sortLocked: searching,
  };
  const hrefOf = (lead: CompanyLead) => liveCustomerHref(run, lead.customer, moving);
  const open = (lead: CompanyLead) => router.push(hrefOf(lead), { scroll: false });
  // Only over the whole list: with a filter on, the founder is looking for something else.
  const unfiltered = countFilters(filters).all === 0 && !filters.query && filters.view === "all";
  const potential =
    unfiltered && !searching
      ? bestFirst(read.filter((lead) => lead.stage === "not_started" && isPotential(lead))).slice(
          0,
          MOST_LIKELY,
        )
      : [];

  return (
    <div>
      <PageHeader
        title={view === "brief" ? "Market brief" : "Companies"}
        icon="building"
        back={view === "brief" ? "/companies" : undefined}
        info={`Who could buy ${run.product.name}${madeOn ? `. List from ${madeOn}` : ""}.`}
        actions={
          <>
            {view === "list" && decided.length > 0 ? (
              <Button size="sm" variant="quiet" className="max-sm:hidden" onClick={() => csv(read)}>
                Download list
              </Button>
            ) : null}
            {view === "list" ? (
              <Button size="sm" variant="quiet" href="/companies?tab=brief">
                Market brief
              </Button>
            ) : null}
            <SearchAgain target={target} />
          </>
        }
      />

      {view === "brief" ? (
        <MarketBrief target={target} />
      ) : (
        <>
          {/* On a narrow screen it sits behind Filters, which needs a list to show. */}
          {searchPicker ? (
            <div className={`mb-4 ${customers.length > 0 ? "max-lg:hidden" : ""}`}>
              {searchPicker}
            </div>
          ) : null}

          <SearchNotes runId={run.run_id} notes={run.notes} />
          <StartWithThese target={target} runId={listRunId} leads={potential} hrefOf={hrefOf} />

          {customers.length > 0 ? (
            <CompaniesTools leads={read} {...selects} onShowOnly={() => setChoosing(true)} />
          ) : null}
          {chosen ? (
            <p className="mb-4 text-sm text-ink-muted">
              {[
                chosen.description,
                chosen.signals.length ? `Signals: ${chosen.signals.join(", ")}` : "",
                chosenChip
                  ? `${chosenChip.buyers} of ${chosenChip.customers} with a named buyer`
                  : "",
              ]
                .filter(Boolean)
                .join(". ")}
            </p>
          ) : null}

          {searching ? (
            <div className="mb-4 flex items-center gap-2 rounded-card border border-accent-line bg-accent-subtle px-4 py-3 text-sm">
              <Spinner />
              <p role="status" className="text-ink">
                {foundSoFar(customers.length)} New ones are added at the bottom, and the list is
                sorted when the search ends.
              </p>
            </div>
          ) : null}

          {shown.length > 0 ? (
            <CustomersTable
              target={target}
              runId={listRunId}
              hrefOf={hrefOf}
              leads={shown}
              fresh={fresh}
              picked={picked}
              onPick={setPicked}
              onOpen={open}
            />
          ) : customers.length > 0 ? (
            <NothingPasses
              options={loosenOptions(leads, filters, typeName)}
              filters={filters}
              onFilters={setFilters}
            />
          ) : oneSearch ? (
            <EmptyBlock
              title="This search found none"
              action={
                <Button size="sm" variant="quiet" onClick={showAll}>
                  Show all searches
                </Button>
              }
            >
              Pick All searches under Show to see every company.
            </EmptyBlock>
          ) : (
            <CompaniesEmpty target={target} />
          )}

          {ticked.length > 0 ? (
            <PickedBar
              target={target}
              names={ticked.map((lead) => lead.customer.name)}
              compareHref={ticked.length > 1 ? compareHref(ticked) : null}
              emailsHref={emailsHref(ticked)}
              onDownload={() => csv(ticked)}
              onClear={() => setPicked([])}
            />
          ) : null}

          {choosing ? (
            <ShowOnly
              leads={read}
              filters={filters}
              shown={passing.filter((lead) => !isChecking(lead.customer)).length}
              onChange={setFilters}
              onClose={() => setChoosing(false)}
              onClear={() =>
                setFilters({ ...NO_FILTERS, view: filters.view, query: filters.query })
              }
            >
              {searchPicker}
              <FilterSelects {...selects} stacked />
            </ShowOnly>
          ) : null}

          {decided.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
              <span>
                <b className="text-ink">{decided.length}</b> companies
              </span>
              <span>
                <b className="text-ink">{named}</b> with a named person
              </span>
              <span>
                <b className="text-ink">{unreachable}</b> we cannot reach yet
              </span>
              {madeOn ? <span className="ml-auto">Read on {madeOn}</span> : null}
              <Button
                size="sm"
                variant="quiet"
                className="mt-2 sm:hidden"
                onClick={() => csv(read)}
              >
                Download list
              </Button>
            </div>
          ) : null}
          <LeftOutByYou target={target} companies={run.left_out ?? []} />
          {removed.length > 0 ? (
            <p className="mt-1 text-sm text-ink-muted">
              {`We left out ${removed.map(({ reason, count }) => `${count} ${reason}`).join(", ")}.`}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

export function LiveCustomersPage() {
  return (
    <SearchGate title="Companies" bySearch whileRunning>
      {(search) => <Customers key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
