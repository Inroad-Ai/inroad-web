"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { StatStrip } from "@/components/ui/StatStrip";
import { Tabs } from "@/components/ui/Tabs";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import {
  companyKey,
  customersCsv,
  leftOut,
  listDate,
  segments,
  typeNamer,
} from "@/lib/founder/customers";
import {
  filterLeads,
  leadBucket,
  leadsFrom,
  sortLeads,
  type ContactFilter,
  type LeadSort,
} from "@/lib/founder/leads";
import {
  checked,
  foundSoFar,
  inOrder,
  isChecking,
  liveCustomerHref,
  sameOrder,
  steadyOrder,
} from "@/lib/founder/live";
import { isNew } from "@/lib/founder/searches";

import { CustomersTable } from "./CustomersTable";
import { LeadFilters } from "./LeadFilters";
import { LeftOutByYou } from "./LeftOutByYou";
import { MarketBrief } from "./MarketBrief";
import { SearchAgain } from "./SearchAgain";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const ALL = "all";
const FIRST_SHOWN = 10;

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
  const [tab, setTab] = useState(ALL);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ContactFilter>("any");
  const [sort, setSort] = useState<LeadSort>("ready");
  const [onScreen, setOnScreen] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const router = useRouter();
  const view = useSearchParams().get("tab") === "brief" ? "brief" : "list";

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
  const chips = segments(
    decided,
    product.customer_types.map((type) => type.id),
  );
  const active = chips.length === 1 ? chips[0].id : tab;
  const chosen = product.customer_types.find((type) => type.id === active);
  const chosenChip = chips.find((chip) => chip.id === active);
  const madeOn = listDate(run.finished_at ?? run.created_at);
  const needle = query.trim().toLowerCase();
  const leads = leadsFrom(
    customers,
    contacts.status === "ready" ? contacts.data : [],
    target.productId,
  );
  const ready = leads.filter((lead) => leadBucket(lead) === "ready").length;
  const messaged = leads.filter((lead) => lead.stage !== "not_started").length;
  const inView = leads.filter(
    ({ customer }) =>
      (active === ALL ||
        customer.customer_type === active ||
        (isChecking(customer) && !customer.customer_type)) &&
      `${customer.name} ${customer.why}`.toLowerCase().includes(needle),
  );
  const shown = steady
    ? inOrder(filterLeads(inView, filter), steady, (lead) => companyKey(lead.customer))
    : sortLeads(filterLeads(inView, filter), sort);
  // The best few first, so the list reads as a short to-do. A search or filter shows every match.
  const narrowed = needle !== "" || filter !== "any" || tab !== ALL;
  const visible = expanded || narrowed ? shown : shown.slice(0, FIRST_SHOWN);
  const fresh = new Set(customers.filter((c) => isNew(c, run)).map((c) => c.rank));
  const removed = leftOut(run);

  return (
    <div>
      <PageHeader
        title="Companies"
        icon="building"
        info={`Who could buy ${run.product.name}${madeOn ? `. List from ${madeOn}` : ""}.`}
        actions={
          <>
            {decided.length > 0 ? (
              <Button
                size="sm"
                variant="quiet"
                onClick={() => download(`leads-${run.run_id}.csv`, customersCsv(decided, typeName))}
              >
                Export list
              </Button>
            ) : null}
            <SearchAgain target={target} />
          </>
        }
      />

      <div className="mb-5">
        <Tabs
          variant="underline"
          activeId={view}
          onChange={(id) =>
            router.replace(id === "brief" ? "/companies?tab=brief" : "/companies", {
              scroll: false,
            })
          }
          items={[
            { id: "list", label: "Companies", count: customers.length },
            { id: "brief", label: "Market brief" },
          ]}
        />
      </div>

      {view === "brief" ? (
        <MarketBrief target={target} />
      ) : (
        <>
          {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}

          {searching ? (
            <div className="mb-5 flex items-center gap-2 rounded-md bg-surface-raised px-4 py-3 text-sm">
              <Spinner />
              <p role="status" className="text-ink">
                {foundSoFar(customers.length)} New ones are added at the bottom, and the list is
                sorted when the search ends.
              </p>
            </div>
          ) : null}

          {run.notes?.length ? (
            <ul className="mb-5 space-y-1 rounded-card bg-surface-raised px-4 py-3 text-sm text-ink">
              {run.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}

          {customers.length > 0 ? (
            <div className="mb-4 grid gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <LeadFilters
                  leads={inView.filter((lead) => !isChecking(lead.customer))}
                  value={filter}
                  onChange={setFilter}
                />
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  {chips.length > 0 ? (
                    <Select
                      aria-label="Customer type"
                      value={active}
                      onChange={(event) => setTab(event.target.value)}
                    >
                      {chips.length > 1 ? <option value={ALL}>All types</option> : null}
                      {chips.map((chip) => (
                        <option key={chip.id} value={chip.id}>
                          {`${typeName(chip.id)} (${chip.customers})`}
                        </option>
                      ))}
                    </Select>
                  ) : null}
                  <Input
                    type="search"
                    aria-label="Search companies"
                    placeholder="Search this list"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <Select
                    aria-label="Sort"
                    disabled={searching}
                    value={sort}
                    onChange={(event) => setSort(event.target.value as LeadSort)}
                  >
                    <option value="ready">Ready to contact first</option>
                    <option value="recent">Recently found first</option>
                  </Select>
                </div>
              </div>
              {chosen ? (
                <p className="text-sm text-ink-muted">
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
            </div>
          ) : null}

          {shown.length > 0 ? (
            <>
              <CustomersTable
                hrefOf={(lead) => liveCustomerHref(run, lead.customer, moving)}
                target={target}
                runId={listRunId}
                leads={visible}
                fresh={fresh}
                onOpen={(lead) =>
                  router.push(liveCustomerHref(run, lead.customer, moving), { scroll: false })
                }
              />
              {visible.length < shown.length ? (
                <div className="mt-3 flex justify-center">
                  <Button size="sm" variant="quiet" onClick={() => setExpanded(true)}>
                    {`Show all ${shown.length} companies`}
                  </Button>
                </div>
              ) : null}
            </>
          ) : customers.length > 0 ? (
            <EmptyBlock
              title="No companies match"
              action={
                <Button
                  size="sm"
                  variant="quiet"
                  onClick={() => {
                    setTab(ALL);
                    setQuery("");
                    setFilter("any");
                  }}
                >
                  Clear search and filters
                </Button>
              }
            >
              Try another word, tab or filter.
            </EmptyBlock>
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
            <EmptyBlock
              title="No companies found"
              action={
                <Button href="/product" size="sm" variant="quiet">
                  Edit your product
                </Button>
              }
            >
              Try wider places, or describe your customers in a different way.
            </EmptyBlock>
          )}

          {customers.length > 0 ? (
            <div className="mt-4">
              <StatStrip
                items={[
                  { value: customers.length, label: "companies" },
                  { value: ready, label: "ready to contact" },
                  { value: messaged, label: "with a message" },
                ]}
              />
            </div>
          ) : null}
          <LeftOutByYou target={target} companies={run.left_out ?? []} />
          {removed.length > 0 ? (
            <div className="mt-6 max-w-2xl">
              <Panel title="Left out of the list">
                <ul className="space-y-1 text-sm text-ink-muted">
                  {removed.map(({ reason, count }) => (
                    <li key={reason}>
                      {count} {reason}
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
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
