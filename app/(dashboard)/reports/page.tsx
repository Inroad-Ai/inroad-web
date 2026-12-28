import { Suspense } from "react";

import { FounderReportsPage } from "@/components/composed/journeys/founder/reports/FounderReportsPage";
import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { ReportsPage } from "@/components/composed/journeys/jobseeker/ReportsPage";

export default function ReportsRoute() {
  return (
    <Suspense>
      <ByJourney
        views={{ founder: <FounderReportsPage />, job_seeker: <ReportsPage /> }}
        redirect={{ meet_people: "/overview", explore: "/overview", general: "/overview" }}
      />
    </Suspense>
  );
}
