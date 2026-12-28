import { Suspense } from "react";

import { ComparePage } from "@/components/composed/journeys/compare/ComparePage";

export default function Page() {
  return (
    <Suspense>
      <ComparePage />
    </Suspense>
  );
}
