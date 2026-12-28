import { Suspense } from "react";

import { DealsPage } from "@/components/composed/journeys/founder/deals/DealsPage";

export default function Page() {
  return (
    <Suspense>
      <DealsPage />
    </Suspense>
  );
}
