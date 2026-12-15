import { Suspense } from "react";

import { LiveExplore } from "@/components/composed/journeys/explore/LiveExplore";
import { dataSource } from "@/lib/data/flags";
import { SavedPage } from "@/components/composed/journeys/explore/SavedPage";

export default function Page() {
  // The sample industries are test-mode data; live mode reads our own company data.
  if (dataSource("ask") === "live") {
    return (
      <Suspense>
        <LiveExplore />
      </Suspense>
    );
  }
  return <SavedPage />;
}
