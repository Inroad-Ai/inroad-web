import { Landing } from "@/components/composed/ledger/setup/landing/Landing";
import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";

export default async function LandingPage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return <Landing key={params.pipeline ?? "any"} {...params} />;
}
