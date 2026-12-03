import { Suspense } from "react";

import { DiscoverResultsPage } from "@/components/composed/dashboard/v2/pages/DiscoverResultsPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DiscoverResultsPage />
    </Suspense>
  );
}
