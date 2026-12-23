"use client";

import { useMemo, useRef, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { customersCsv, leftOut, listDate, segments, typeNamer } from "@/lib/founder/customers";
import {
  filterLeads,
  leadsFrom,
  NO_FILTERS,
  type LeadFilters as Filters,
} from "@/lib/founder/leads";

import { CustomerDetails } from "./CustomerDetails";
import { CustomersTable } from "./CustomersTable";
import { LeadFilters } from "./LeadFilters";
import { SearchAgain } from "./SearchAgain";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const ALL = "all";

function download(name: string, csv: string) {
  // The mark at the start tells Excel the file is UTF-8, so names keep their accents.
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function Customers({ target, run, product }: FinishedSearch) {
  const contacts = useFounderContacts(target.goalId);
  const [tab, setTab] = useState(ALL);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [pickedRank, setPickedRank] = useState<number | null>(null);
  const details = useRef<HTMLDivElement>(null);

  const customers = useMemo(
    () => [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank),
    [run.customers],
  );
  const typeName = typeNamer(product.customer_types);
  const chips = segments(
    customers,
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
  const ready = leads.filter((lead) => lead.state !== "none").length;
  const inView = leads.filter(
    ({ customer }) =>
      (active === ALL || customer.customer_type === active) &&
      `${customer.name} ${customer.why}`.toLowerCase().includes(needle),
  );
  const shown = filterLeads(inView, filters);
  const picked =
    shown.find((lead) => lead.customer.rank === pickedRank)?.customer ?? shown[0]?.customer ?? null;
  const removed = leftOut(run);

  return (
    <div>
      <PageTitle
        title="Leads"
        sub={`${customers.length} ${customers.length === 1 ? "lead" : "leads"} for ${run.product.name}, ${ready} with a way to contact them${madeOn ? `. List from ${madeOn}` : ""}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <SearchAgain target={target} />
            {customers.length > 0 ? (
              <Button
                size="sm"
                onClick={() =>
                  download(`leads-${run.run_id}.csv`, customersCsv(customers, typeName))
                }
              >
                Export list
              </Button>
            ) : null}
          </div>
        }
      />

      <p className="-mt-2 mb-5 flex flex-wrap gap-4 text-sm">
        <TextLink href="/companies/competitors">Competitors</TextLink>
        <TextLink href="/product">Your product</TextLink>
      </p>

      {run.notes?.length ? (
        <ul className="mb-5 space-y-1 rounded-md bg-surface-raised px-4 py-3 text-sm text-ink">
          {run.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}

      {chips.length > 0 ? (
        <div className="mb-4">
          <Tabs
            activeId={active}
            onChange={setTab}
            items={[
              ...(chips.length > 1 ? [{ id: ALL, label: "All", count: customers.length }] : []),
              ...chips.map((chip) => ({
                id: chip.id,
                label: typeName(chip.id),
                count: chip.customers,
              })),
            ]}
          />
          {chosen ? (
            <p className="mt-2 text-sm text-ink-muted">
              {[
                chosen.description,
                chosen.signals.length ? `Signals: ${chosen.signals.join(", ")}` : "",
                chosenChip
                  ? `${chosenChip.buyers} of ${chosenChip.customers} with a named buyer`
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          {customers.length > 0 ? (
            <div className="mb-4 grid gap-3">
              <div className="max-w-xs">
                <Input
                  type="search"
                  aria-label="Search leads"
                  placeholder="Search this list"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <LeadFilters leads={inView} value={filters} onChange={setFilters} />
            </div>
          ) : null}
          {shown.length > 0 ? (
            <CustomersTable
              runId={run.run_id}
              competitors={run.competitors ?? []}
              leads={shown}
              picked={picked}
              onPick={(customer) => {
                setPickedRank(customer.rank);
                details.current?.focus({ preventScroll: true });
                details.current?.scrollIntoView({ block: "start" });
              }}
            />
          ) : customers.length > 0 ? (
            <EmptyBlock title="No leads match">Try another word, tab or filter.</EmptyBlock>
          ) : (
            <EmptyBlock
              title="No leads found"
              action={
                <Button href="/product" size="sm" variant="quiet">
                  Edit your product
                </Button>
              }
            >
              Try wider places, or describe your customers in a different way.
            </EmptyBlock>
          )}
        </div>

        <aside className="h-fit space-y-5 2xl:max-w-none max-w-2xl">
          <div ref={details} tabIndex={-1} className="scroll-mt-20 outline-none">
            {picked ? <CustomerDetails customer={picked} /> : null}
          </div>
          {removed.length > 0 ? (
            <section className="rounded-md border border-line p-4">
              <h2 className="font-sans-semibold text-ink">Left out of the list</h2>
              <ul className="mt-2 space-y-1 text-sm text-ink-muted">
                {removed.map(({ reason, count }) => (
                  <li key={reason}>
                    {count} {reason}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export function LiveCustomersPage() {
  return (
    <SearchGate title="Leads">
      {(search) => <Customers key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
