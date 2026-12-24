"use client";

import { useMemo, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { customersCsv, leftOut, listDate, segments, typeNamer } from "@/lib/founder/customers";
import {
  filterLeads,
  leadBucket,
  leadsFrom,
  sortLeads,
  type ContactFilter,
  type LeadSort,
} from "@/lib/founder/leads";
import { isNew } from "@/lib/founder/searches";

import { CustomersTable } from "./CustomersTable";
import { LeadFilters } from "./LeadFilters";
import { LeadPanel } from "./LeadPanel";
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

function Customers({ target, run, product, searchPicker, oneSearch }: FinishedSearch) {
  const contacts = useFounderContacts(target.goalId);
  const [tab, setTab] = useState(ALL);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ContactFilter>("any");
  const [sort, setSort] = useState<LeadSort>("ready");
  const [pickedRank, setPickedRank] = useState<number | null>(null);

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
  const ready = leads.filter((lead) => leadBucket(lead) === "ready").length;
  const messaged = leads.filter((lead) => lead.stage !== "not_started").length;
  const inView = leads.filter(
    ({ customer }) =>
      (active === ALL || customer.customer_type === active) &&
      `${customer.name} ${customer.why}`.toLowerCase().includes(needle),
  );
  const shown = sortLeads(filterLeads(inView, filter), sort);
  const fresh = new Set(customers.filter((c) => isNew(c, run)).map((c) => c.rank));
  const picked = leads.find((lead) => lead.customer.rank === pickedRank) ?? null;
  const removed = leftOut(run);

  return (
    <div>
      <PageTitle
        title="Leads"
        sub={`${customers.length} ${customers.length === 1 ? "lead" : "leads"} for ${run.product.name}: ${ready} ready to contact, ${messaged} with a message${madeOn ? `. List from ${madeOn}` : ""}.`}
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

      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}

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

      <div className={`grid gap-6 ${picked ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
        {picked ? (
          <LeadPanel
            lead={picked}
            target={target}
            runId={run.run_id}
            onClose={() => setPickedRank(null)}
          />
        ) : null}
        <div className="min-w-0">
          {customers.length > 0 ? (
            <div className="mb-4 grid gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-full max-w-xs">
                  <Input
                    type="search"
                    aria-label="Search leads"
                    placeholder="Search this list"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-ink-muted">
                  Sort
                  <Select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as LeadSort)}
                  >
                    <option value="ready">Ready to contact first</option>
                    <option value="recent">Recently found first</option>
                  </Select>
                </label>
              </div>
              <LeadFilters leads={inView} value={filter} onChange={setFilter} />
            </div>
          ) : null}
          {shown.length > 0 ? (
            <CustomersTable
              runId={run.run_id}
              leads={shown}
              picked={picked}
              fresh={fresh}
              onPick={(lead) => setPickedRank(lead.customer.rank)}
              narrow={picked !== null}
            />
          ) : customers.length > 0 ? (
            <EmptyBlock title="No leads match">Try another word, tab or filter.</EmptyBlock>
          ) : oneSearch ? (
            <EmptyBlock title="This search found none">
              Pick All searches under Show to see every lead.
            </EmptyBlock>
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
          {removed.length > 0 ? (
            <section className="mt-6 max-w-2xl rounded-md border border-line p-4">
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
        </div>
      </div>
    </div>
  );
}

export function LiveCustomersPage() {
  return (
    <SearchGate title="Leads" bySearch>
      {(search) => <Customers key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
