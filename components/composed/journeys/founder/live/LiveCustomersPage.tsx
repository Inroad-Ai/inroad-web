"use client";

import { useMemo, useRef, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { customersCsv, leftOut, typeNamer } from "@/lib/founder/customers";

import { CustomerDetails } from "./CustomerDetails";
import { CustomersTable } from "./CustomersTable";
import { SearchAgain } from "./SearchAgain";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const ALL = "all";

const SOON = [
  { name: "Fit score", line: "A score out of 100, with the points behind it." },
  { name: "Write a message", line: "A draft made from the proof. You send it yourself." },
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
  const types = [...new Set(customers.map((customer) => customer.customer_type))];
  const needle = query.trim().toLowerCase();
  const shown = customers.filter(
    (customer) =>
      (tab === ALL || customer.customer_type === tab) &&
      `${customer.name} ${customer.why}`.toLowerCase().includes(needle),
  );
  const picked = shown.find((customer) => customer.rank === pickedRank) ?? shown[0] ?? null;
  const removed = leftOut(run);

  return (
    <div>
      <PageTitle
        title="Customers"
        sub={`${customers.length} possible ${customers.length === 1 ? "customer" : "customers"} for ${run.product.name}, best first.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button href="/companies/competitors" size="sm" variant="quiet">
              Competitors
            </Button>
            <Button href="/product" size="sm" variant="quiet">
              Your product
            </Button>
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

      {run.notes?.length ? (
        <ul className="mb-5 space-y-1 rounded-md bg-surface-raised px-4 py-3 text-sm text-ink">
          {run.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}

      {types.length > 1 ? (
        <div className="mb-4">
          <Tabs
            variant="underline"
            activeId={tab}
            onChange={setTab}
            items={[
              { id: ALL, label: "All", count: customers.length },
              ...types.map((id) => ({
                id,
                label: typeName(id),
                count: customers.filter((customer) => customer.customer_type === id).length,
              })),
            ]}
          />
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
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

        <aside className="h-fit space-y-5">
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
          <ComingSoon items={SOON} />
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
