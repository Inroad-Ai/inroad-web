import { Suspense } from "react";

import { LiveCustomerPage } from "@/components/composed/journeys/founder/live/LiveCustomerPage";

export default async function CustomerPage({ params }: { params: Promise<{ rank: string }> }) {
  const { rank } = await params;
  return (
    <Suspense>
      <LiveCustomerPage rank={rank} />
    </Suspense>
  );
}
