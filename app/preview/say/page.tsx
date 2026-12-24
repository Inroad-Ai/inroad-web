import { readSetupParams } from "@/components/composed/ledger/setup/read-params";
import type { PageSearch } from "@/components/composed/ledger/setup/read-params";
import { SayGoal } from "@/components/composed/ledger/setup/say/SayGoal";

export default async function SayPage({ searchParams }: { searchParams: PageSearch }) {
  const params = await readSetupParams(searchParams);
  return <SayGoal key={`${params.pipeline}-${params.state}`} {...params} />;
}
