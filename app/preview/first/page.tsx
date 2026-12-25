import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { FirstMessage } from "@/components/composed/ledger/setup/first/FirstMessage";
import { SavedStep } from "@/components/composed/ledger/setup/SavedStep";

export default async function FirstPage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return (
    <SavedStep step="first" {...params}>
      <FirstMessage key={params.pipeline} {...params} />
    </SavedStep>
  );
}
