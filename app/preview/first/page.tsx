import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { FirstMessage } from "@/components/composed/ledger/setup/first/FirstMessage";

export default async function FirstPage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return <FirstMessage key={params.pipeline} {...params} />;
}
