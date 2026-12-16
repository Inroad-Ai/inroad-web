"use client";

import { useMemo, useRef, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { TextLink } from "@/components/ui/TextLink";
import { customersCsv, leftOut, listDate, segments, typeNamer } from "@/lib/founder/customers";

import { CustomerDetails } from "./CustomerDetails";
import { CustomersTable } from "./CustomersTable";
import { SearchAgain } from "./SearchAgain";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const ALL = "all";

// Shown until their backend exists; each one moves onto the page when it does.
const HELD = [
  { name: "Write to the buyer", line: "A draft from the proof, sent only after you approve it." },
  { name: "Draft ready and Replied", line: "Each customer's status from your messages." },
  { name: "Find companies like these", line: "More customers like the ones you pick." },
];

function download(name: string, csv: string) {
  // The mark at the start tells Excel the file is UTF-8, so names keep their accents.
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function Customers({ goalId, run, product }: FinishedSearch) {
  const [tab, setTab] = useState(ALL);
  const [query, setQuery] = useState("");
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
  const buyers = customers.filter((customer) => customer.contact.person).length;
  const active = chips.length === 1 ? chips[0].id : tab;
  const chosen = product.customer_types.find((type) => type.id === active);
  const chosenChip = chips.find((chip) => chip.id === active);
  const madeOn = listDate(run.finished_at ?? run.created_at);
  const needle = query.trim().toLowerCase();
  const shown = customers.filter(
    (customer) =>
      (active === ALL || customer.customer_type === active) &&
      `${customer.name} ${customer.why}`.toLowerCase().includes(needle),
  );
  const picked = shown.find((customer) => customer.rank === pickedRank) ?? shown[0] ?? null;
  const removed = leftOut(run);

  return (
    <div>
      <PageTitle
        title="Customers"
        sub={`${customers.length} ${customers.length === 1 ? "customer" : "customers"}, ${buyers} ${buyers === 1 ? "buyer" : "buyers"} found for ${run.product.name}${madeOn ? `. List from ${madeOn}` : ""}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <SearchAgain goalId={goalId} />
            {customers.length > 0 ? (
              <Button
                size="sm"
                onClick={() =>
                  download(`customers-${run.run_id}.csv`, customersCsv(customers, typeName))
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
            <div className="mb-3 max-w-xs">
              <Input
                type="search"
                aria-label="Filter customers"
                placeholder="Filter this list"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          ) : null}
          {shown.length > 0 ? (
            <CustomersTable
              customers={shown}
              picked={picked}
              onPick={(customer) => {
                setPickedRank(customer.rank);
                details.current?.focus({ preventScroll: true });
                details.current?.scrollIntoView({ block: "start" });
              }}
            />
          ) : customers.length > 0 ? (
            <EmptyBlock title="No customers match">Try another word or tab.</EmptyBlock>
          ) : (
            <EmptyBlock
              title="No customers found"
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
          <ComingSoon items={HELD} />
        </aside>
      </div>
    </div>
  );
}

export function LiveCustomersPage() {
  return (
    <SearchGate title="Customers">
      {(search) => <Customers key={search.run.run_id} {...search} />}
    </SearchGate>
  );
}
