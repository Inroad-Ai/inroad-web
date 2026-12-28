import { Suspense } from "react";

import { FounderHistoryPage } from "@/components/composed/journeys/founder/history/FounderHistoryPage";
import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";

export default function HistoryRoute() {
  return (
    <Suspense>
      <ByJourney
        views={{ founder: <FounderHistoryPage /> }}
        redirect={{
          job_seeker: "/overview",
          meet_people: "/overview",
          explore: "/overview",
          general: "/overview",
        }}
      />
    </Suspense>
  );
}
