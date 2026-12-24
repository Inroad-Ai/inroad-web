import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { LiveResearchPage } from "@/components/composed/journeys/founder/live/LiveDiscoverPages";
import { JobSeekerDiscover } from "@/components/composed/journeys/jobseeker/JobSeekerDiscover";

export default function ResearchPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: <LiveResearchPage />,
          job_seeker: <JobSeekerDiscover />,
        }}
        redirect={{ explore: "/explore", meet_people: "/contacts" }}
      />
    </Suspense>
  );
}
