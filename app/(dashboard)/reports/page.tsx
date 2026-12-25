import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { ReportsPage } from "@/components/composed/journeys/jobseeker/ReportsPage";

export default function ReportsRoute() {
  return (
    <Suspense>
      <ByJourney
        views={{ job_seeker: <ReportsPage /> }}
        redirect={{
          founder: "/overview",
          meet_people: "/overview",
          explore: "/overview",
          general: "/overview",
        }}
      />
    </Suspense>
  );
}
