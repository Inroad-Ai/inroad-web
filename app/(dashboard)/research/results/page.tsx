import { Suspense } from "react";

import { DiscoverResultsPage } from "@/components/composed/dashboard/pages/DiscoverResultsPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DiscoverResultsPage />
    </Suspense>
  );
}
