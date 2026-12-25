"use client";

import { PageTitle } from "@/components/composed/workspace/PageTitle";

import { BuyersTable } from "./BuyersTable";
import { SearchGate } from "./SearchGate";

export function LivePeoplePage() {
  return (
    <SearchGate title="People" bySearch>
      {({ run, target, searchPicker }) => (
        <div className="space-y-5">
          <PageTitle
            title="People"
            sub={`The buyers at your leads to talk to about ${run.product.name}.`}
          />
          {searchPicker}
          <BuyersTable target={target} runId={run.run_id} customers={run.customers ?? []} />
        </div>
      )}
    </SearchGate>
  );
}
