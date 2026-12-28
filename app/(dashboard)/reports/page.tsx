import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { ReportsPage } from "@/components/composed/journeys/jobseeker/ReportsPage";
import { MeetReports } from "@/components/composed/journeys/meet/MeetReports";

export default function ReportsRoute() {
  return (
    <Suspense>
      <ByJourney
        views={{ job_seeker: <ReportsPage />, meet_people: <MeetReports /> }}
        redirect={{
          founder: "/overview",
          explore: "/overview",
          general: "/overview",
        }}
      />
    </Suspense>
  );
}
