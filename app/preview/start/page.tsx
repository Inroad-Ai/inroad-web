import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { StartFree } from "@/components/composed/ledger/setup/start/StartFree";

export default async function StartPage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return <StartFree key={`${params.pipeline}-${params.state}`} {...params} />;
}
