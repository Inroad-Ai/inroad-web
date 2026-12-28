import { Suspense } from "react";

import { FounderReportsPage } from "@/components/composed/journeys/founder/reports/FounderReportsPage";
import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { ReportsPage } from "@/components/composed/journeys/jobseeker/ReportsPage";
import { MeetReports } from "@/components/composed/journeys/meet/MeetReports";

export default function ReportsRoute() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: <FounderReportsPage />,
          job_seeker: <ReportsPage />,
          meet_people: <MeetReports />,
        }}
        redirect={{ explore: "/overview", general: "/overview" }}
      />
    </Suspense>
  );
}
