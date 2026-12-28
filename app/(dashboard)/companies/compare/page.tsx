import { Suspense } from "react";

import { ComparePage } from "@/components/composed/journeys/founder/companies/ComparePage";

export default function CompareRoute() {
  return (
    <Suspense>
      <ComparePage />
    </Suspense>
  );
}
