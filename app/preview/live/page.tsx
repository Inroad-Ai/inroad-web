import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { LiveResults } from "@/components/composed/ledger/setup/live/LiveResults";

export default async function LivePage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return <LiveResults key={params.pipeline} {...params} />;
}
