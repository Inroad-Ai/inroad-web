import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { LiveResults } from "@/components/composed/ledger/setup/live/LiveResults";
import { SavedStep } from "@/components/composed/ledger/setup/SavedStep";

export default async function LivePage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return (
    <SavedStep step="live" {...params}>
      <LiveResults key={params.pipeline} {...params} />
    </SavedStep>
  );
}
