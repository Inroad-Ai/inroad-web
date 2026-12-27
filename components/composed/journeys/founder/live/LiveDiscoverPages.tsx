"use client";

import { PageHeader } from "@/components/ui/PageHeader";

import { BuyersTable } from "./BuyersTable";
import { SearchGate } from "./SearchGate";

export function LivePeoplePage() {
  return (
    <SearchGate title="People" bySearch>
      {({ run, target, searchPicker, listRunId }) => (
        <div className="space-y-5">
          <PageHeader title="People" icon="users" />
          <p className="text-sm text-ink-muted">
            The buyers at your leads to talk to about {run.product.name}.
          </p>
          {searchPicker}
          <BuyersTable
            target={target}
            runId={run.run_id}
            listRunId={listRunId}
            customers={run.customers ?? []}
          />
        </div>
      )}
    </SearchGate>
  );
}
